import Navbar from '../components/landing/Navbar'
import Hero from '../components/landing/Hero'
import Features from '../components/landing/Features'
import HowItWorks from '../components/landing/HowItWorks'
import Divider from '../components/landing/Divider'
import Testimonials from '../components/landing/Testimonials'
import FAQ from '../components/landing/FAQ'
import CTA from '../components/landing/CTA'
import Footer from '../components/landing/Footer'



const LandingPage = () => {
  return (
    <div>
      <Navbar />
      <Hero/>
      <Features/>
      <HowItWorks/>
      <Divider/>
      <Testimonials/>
      <FAQ/>
      <CTA/>
      <Footer/>
    </div>
  )
}

export default LandingPage