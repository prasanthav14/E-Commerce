import React from 'react';
import Welcome from '../../components/welcome/welcome';
// import Carousal from '../../components/carousal/carousal';
import Contact from '../../components/contact/contact';
import Gallery from '../../components/gallery/gallery';
import Head from '../../components/head/head'
import Footer from '../../components/footer/footer'
import RentalInfo from '../../components/rentalinfo/rentalinfo';
import BookingInfo from '../../components/bookinginfo/bookinginfo';
import './Home.css';

function Home() {
  return (
    <div className="home-screen">
     {/* <React.StrictMode> */}
      <Head />
      {/* <Carousal /> */}
      <main>
        <Welcome/>
        <RentalInfo/>
        <BookingInfo/>
        <Gallery/>
        <Contact/>
      </main>
      <Footer/>
     {/* </React.StrictMode> */}
    </div>
  );
}

export default Home;
