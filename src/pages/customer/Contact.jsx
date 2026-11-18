import React from 'react';
import  { Link } from "react-router-dom";
import "./Contact.css";
function Contact()
{
  return (
    <div className="contact-page">
    <section className="contact-hero">

     <span>WE WOULD LOVE TO HEAR FROM YOU 🧸
       </span>

     <h1>Get In</h1>

      <p>Have a question or need help choosing a gift?
      We are always happy to help you!</p>
  
   </section>


   <section className="contact-container">

     <div className="contact-info">
      <h2>Let's Talk</h2>

      <p>
         Feel free to contact us. We will get back to you
        as soon as possible.
      </p>

       <div className="contact-detail">
        <span>📍</span>
          <div>
              <h3>Our Location</h3>
             <p>Sri Lanka</p>
          </div>
       </div>


       <div className="contact-detail">
        <span>📧</span>
          <div>
              <h3>Email Us</h3>
             <p>teddylove@gmail.com</p>
          </div>
       </div>


       <div className="contact-detail">
        <span>📞</span>
        <div>
          <h3>Call Us</h3>
          <p>+94 77 123 4567</p>
        </div>
      </div>

     </div>

     <div className="contact-form">
       <h2>Send Us a Message</h2>
     
         <form onSubmit={(e) =>
         {
           e.preventDefault();
           alert("Thank you! Your Message has been received.");

           e.target.reset();
         } }>

          <label>Your Name: </label>
     
             <input type="text"
              placeholder="Enter your name"

              required
              />


              <label>Your Email: </label>
     
                  <input type="text" placeholder="Enter Your Email"

                  required />


                <label> Your Message</label>  
     
                   <textarea
                      rows= "5"

                      placeholder="Write Your Message......"
                      required >

                      </textarea>
     
         <button type="submit">Send Messages</button>
     
     </form>

     
     </div>



   </section>
    </div>
      
    
  )
}

export default Contact;