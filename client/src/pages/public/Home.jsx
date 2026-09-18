import React from 'react';
import Hero from '../../components/sections/Hero';
import Features from '../../components/sections/Features';
import HowItWorks from '../../components/sections/HowItWorks';
import CareerRoles from '../../components/sections/CareerRoles';
import CTA from '../../components/sections/CTA';

export default function Home() {
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <CareerRoles />
      <CTA />
    </>
  );
}
