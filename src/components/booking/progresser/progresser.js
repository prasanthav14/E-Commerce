import React from 'react';
import "./progresser.css"
import Box from '@mui/material/Box';
import Stepper from '@mui/material/Stepper';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';

import { bookingStore } from '../../../zustand/store';

const steps = [
  'Contact Details',
  'Event Requirements',
  'Payment',
];

function Progresser() {

  const bookingGlobalState = bookingStore(state => state.bookingGlobalState);
  const setGlobalState = bookingStore(state => state.setGlobalState);

  const step = bookingGlobalState === "payment" ? 2 : bookingGlobalState === "required" ? 1 : 0;

  const goBack = () => {
    const proceed = window.confirm("Warning: your current entries will be lost")
    if (proceed) {
      if (bookingGlobalState === "required") {
        setGlobalState('personal')
      }
      else if (bookingGlobalState === "payment")
        setGlobalState("required")
    }
  }

  return (
    <>
      <header className="booking-hero">
        <div className="container">
          <p className="booking-eyebrow">Plan your event</p>
          <h1>Program booking.</h1>
          <p>Tell us what you need and bring your event to life.</p>
        </div>
      </header>
      <div className="container booking-progress-wrap">
        <div className="booking-progress">
          {(bookingGlobalState === "required" || bookingGlobalState === "payment") &&
            <button type="button" className="booking-back" onClick={goBack}><span aria-hidden="true">&larr;</span> Previous step</button>}
          <p className="booking-eyebrow">{`Step ${step + 1} of ${steps.length}`}</p>
          <Box sx={{ width: '100%' }}>
            <Stepper activeStep={step} alternativeLabel>
              {steps.map((label, index) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>
        </div>
      </div>
    </>

  );
}

export default Progresser;