import React from 'react';
import Head from '../../components/head/head'
import Footer from '../../components/footer/footer'
import Personaldetails from '../../components/booking/personaldetails/personaldetails';
import Requirements from '../../components/booking/requirements/requirements';
import Bookingpayments from '../../components/booking/bookingpayment/bookingpayments';
import Progresser from "../../components/booking/progresser/progresser.js"
import './BookingServices.css';

import { bookingStore } from '../../zustand/store';

function BookingServices() {

  const bookingGlobalState = bookingStore(state => state.bookingGlobalState);

  return (
    <>
      <Head />
      <main className="event-booking">
        <Progresser />
        <div className="container event-booking-content">
          {
            bookingGlobalState === "personal" ? <Personaldetails /> :
              bookingGlobalState === "required" ? <Requirements /> :
                bookingGlobalState === "payment" ? <Bookingpayments /> : null
          }
        </div>
      </main>
      <Footer />
    </>
  );
}

export default BookingServices;
