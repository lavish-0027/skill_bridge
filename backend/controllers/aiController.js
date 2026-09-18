import Conversation from '../models/Conversation.js';
import ChatMessage from '../models/ChatMessage.js';
import { buildStudentContext } from '../services/aiContextService.js';
import { generateCareerAdvice } from '../services/aiCareerAssistantService.js';

/**
 * @desc    Send a message to AI Career Advisor (create/continue conversation)
 * @route   POST /api/ai/chat
 * @access  Private (Student)
 */
export const chat = async (req, res, next) => {
  try {
    const { message, conversationId } = req.body;

    if (!message || typeof message !== 'string' || message.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'A non-empty message string is required.',
      });
    }

    const trimmedMessage = message.trim();
    let conversation;

    if (conversationId) {
      conversation = await Conversation.findOne({
        _id: conversationId,
        user: req.user._id,
      });

      if (!conversation) {
        return res.status(404).json({
          success: false,
          message: 'Conversation not found or access denied.',
        });
      }
    } else {
      // Derive a friendly title from the user's prompt
      const title =
        trimmedMessage.length > 35
          ? trimmedMessage.slice(0, 35) + '...'
          : trimmedMessage;

      conversation = await Conversation.create({
        user: req.user._id,
        title,
        lastMessageAt: new Date(),
      });
    }

    // Retrieve recent conversation history
    const recentMessages = await ChatMessage.find({
      conversation: conversation._id,
      user: req.user._id,
    })
      .sort({ createdAt: 1 })
      .limit(10)
      .lean();

    // 1. Save student message
    const userMsgRecord = await ChatMessage.create({
      conversation: conversation._id,
      user: req.user._id,
      role: 'user',
      message: trimmedMessage,
    });

    // 2. Build student learning context
    const { structuredContext, contextString } = await buildStudentContext(
      req.user._id
    );

    // 3. Generate career advice from AI service (or dev fallback)
    const reply = await generateCareerAdvice({
      contextString,
      messageHistory: recentMessages,
      userMessage: trimmedMessage,
    });

    // 4. Save AI response
    const aiMsgRecord = await ChatMessage.create({
      conversation: conversation._id,
      user: req.user._id,
      role: 'assistant',
      message: reply,
    });

    // Update conversation last message timestamp
    conversation.lastMessageAt = new Date();
    await conversation.save();

    res.status(200).json({
      success: true,
      conversationId: conversation._id,
      userMessage: userMsgRecord,
      message: reply,
      assistantMessage: aiMsgRecord,
      contextSummary: {
        targetCareer: structuredContext.targetCareer?.title || null,
        assessmentScore: structuredContext.diagnosticAssessment?.score ?? null,
        topSkillGap:
          structuredContext.skillGaps?.highPriority?.[0]?.skill || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all conversations for the logged in student
 * @route   GET /api/ai/conversations
 * @access  Private (Student)
 */
export const getConversations = async (req, res, next) => {
  try {
    const conversations = await Conversation.find({ user: req.user._id })
      .sort({ updatedAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: conversations.length,
      conversations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get conversation by ID with all chat messages
 * @route   GET /api/ai/conversations/:id
 * @access  Private (Student)
 */
export const getConversationById = async (req, res, next) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).lean();

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found or access denied.',
      });
    }

    const messages = await ChatMessage.find({
      conversation: req.params.id,
      user: req.user._id,
    })
      .sort({ createdAt: 1 })
      .lean();

    const { structuredContext } = await buildStudentContext(req.user._id);

    res.status(200).json({
      success: true,
      conversation,
      messages,
      contextSummary: {
        targetCareer: structuredContext.targetCareer?.title || null,
        assessmentScore: structuredContext.diagnosticAssessment?.score ?? null,
        topSkillGap:
          structuredContext.skillGaps?.highPriority?.[0]?.skill || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new empty conversation
 * @route   POST /api/ai/conversations
 * @access  Private (Student)
 */
export const createConversation = async (req, res, next) => {
  try {
    const title = req.body.title?.trim() || 'New Conversation';

    const conversation = await Conversation.create({
      user: req.user._id,
      title,
      lastMessageAt: new Date(),
    });

    res.status(201).json({
      success: true,
      conversation,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a conversation and its messages
 * @route   DELETE /api/ai/conversations/:id
 * @access  Private (Student)
 */
export const deleteConversation = async (req, res, next) => {
  try {
    const conversation = await Conversation.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: 'Conversation not found or access denied.',
      });
    }

    await ChatMessage.deleteMany({ conversation: req.params.id });

    res.status(200).json({
      success: true,
      message: 'Conversation deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current student context summary for telemetry display
 * @route   GET /api/ai/context
 * @access  Private (Student)
 */
export const getContext = async (req, res, next) => {
  try {
    const { structuredContext } = await buildStudentContext(req.user._id);

    res.status(200).json({
      success: true,
      context: structuredContext,
    });
  } catch (error) {
    next(error);
  }
};
