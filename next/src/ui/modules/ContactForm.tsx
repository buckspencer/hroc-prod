"use client"
import React from "react";
import { useForm, SubmitHandler, useWatch } from "react-hook-form";
import PageBanner from "@/ui/PageBanner";
import { VscMap, VscMail, VscCallOutgoing } from "react-icons/vsc";

const WEB3FORMS_API_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_API_KEY;

interface FormData {
  name: string;
  email: string;
  message: string;
  access_key?: string;
  subject?: string;
  from_name?: string;
  botcheck?: boolean;
}

export default function ContactForm() {
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    control,
    formState: { errors, isSubmitSuccessful, isSubmitting },
  } = useForm<FormData>({
    mode: "onTouched",
  });
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [message, setMessage] = React.useState("");

  const userName = useWatch({ 
    control, 
    name: "name", 
    defaultValue: "Someone" 
  });

  React.useEffect(() => {
    setValue('subject', `${userName} sent a message from Website`);
  }, [userName, setValue]);

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ ...data, access_key: WEB3FORMS_API_KEY }),
      });

      const json = await response.json();
      // console.log("API Response:", json);

      if (json.success) {
        setIsSuccess(true);
        setMessage(json.message || "Message sent successfully!");

        // Safe call to reset
        if (reset) {
          reset();
        } else {
          console.warn("reset function is not available");
        }
      } else {
        setIsSuccess(false);
        setMessage(json.message || "An error occurred");
      }
    } catch (error) {
      setIsSuccess(false);
      setMessage("Client Error. Please check the console.log for more info");
      console.log(error);
    }
  };
  
  
  return (
    <>
      <PageBanner title="Contact" subtitle="We would love to hear from you." />

      <div className="section mx-auto w-full max-w-6xl px-4">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-slate-900">
            Holy Resurrection Orthodox Church
          </h2>
          <p className="max-w-md text-slate-700">
            Our office staff will ensure all inquiries are answered in a timely manner.
          </p>

          <div className="mt-4 flex flex-col items-center gap-2 text-slate-700">
            <a
              href="https://maps.app.goo.gl/kyDN1bQ4g8ZmRmp3A"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2"
            >
              <VscMap className="h-4 w-4" />
              <span>5910 E. 5th Street Tucson, AZ 85711</span>
            </a>
            <div className="flex items-center gap-2">
              <VscMail className="h-4 w-4" />
              <a href="mailto:hrocoffice@gmail.com">hrocoffice@gmail.com</a>
            </div>
            <div className="flex items-center gap-2">
              <VscCallOutgoing className="h-4 w-4" />
              <a href="tel:+15206222265">(520) 622-2265</a>
            </div>
          </div>
        </div>

        <h2 className="mt-12 mb-2 text-center text-3xl font-semibold tracking-tight text-slate-900 lg:text-4xl">
          Have a question about our Parish?
        </h2>

        <div className="grid my-10 items-start gap-8 md:grid-cols-2">
          <div>
            <form onSubmit={handleSubmit(onSubmit)} className="my-4">
              <div className="mb-5">
                <input
                  type="text"
                  placeholder="Full Name"
                  autoComplete="false"
                  className={`w-full px-4 py-3 border-2 placeholder:text-slate-500 dark:text-slate-900 rounded-md outline-none dark:placeholder:text-slate-700 dark:bg-yellow-600/50 focus:ring-4 ${errors.name
                    ? "border-red-600 focus:border-red-600 ring-red-100 dark:ring-0"
                    : "border-slate-600 focus:border-gray-600 ring-gray-100 dark:border-gray-600 dark:focus:border-white dark:ring-0"
                    }`}
                  {...register("name", {
                    required: "Full name is required",
                    maxLength: 80
                  })}
                />
                {errors.name && (
                  <div className="mt-1 text-red-600">
                    <small>{errors.name.message}</small>
                  </div>
                )}
              </div>

              <div className="mb-5">
                <label htmlFor="email_address" className="sr-only">
                  Email Address
                </label>
                <input
                  id="email_address"
                  type="email"
                  placeholder="Email Address"
                  autoComplete="false"
                  className={`w-full px-4 py-3 border-2 placeholder:text-slate-500 dark:text-slate-900 rounded-md outline-none dark:placeholder:text-slate-700 dark:bg-yellow-600/50 focus:ring-4 ${errors.email
                    ? "border-red-600 focus:border-red-600 ring-red-100 dark:ring-0"
                    : "border-slate-600 focus:border-gray-600 ring-gray-100 dark:border-gray-600 dark:focus:border-white dark:ring-0"
                    }`}
                  {...register("email", {
                    required: "Enter your email",
                    pattern: {
                      value: /^\S+@\S+$/i,
                      message: "Please enter a valid email"
                    }
                  })}
                />
                {errors.email && (
                  <div className="mt-1 text-red-600">
                    <small>{errors.email.message}</small>
                  </div>
                )}
              </div>

              <div className="mb-3">
                <textarea
                  id="message"
                  placeholder="Your Message"
                  className={`w-full px-4 py-3 border-2 placeholder:text-slate-500 dark:text-slate-900 dark:placeholder:text-slate-700 dark:bg-yellow-600/50 rounded-md outline-none h-36 focus:ring-4 ${errors.message
                    ? "border-red-600 focus:border-red-600 ring-red-100 dark:ring-0"
                    : "border-slate-600 focus:border-gray-600 ring-gray-100 dark:border-gray-600 dark:focus:border-white dark:ring-0"
                    }`}
                  {...register("message", {
                    required: "Enter your Message"
                  })}
                />
                {errors.message && (
                  <div className="mt-1 text-red-600">
                    <small>{errors.message.message}</small>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-4 font-semibold text-slate-900 transition-colors bg-slate-300 rounded-md hover:bg-yellow-600/20 focus:outline-none focus:ring-offset-2 focus:ring focus:ring-gray-200 px-7 dark:bg-yellow-600 dark:text-black">
                {isSubmitting ? (
                  <svg
                    className="w-5 h-5 mx-auto text-slate-900/60 dark:text-black animate-spin"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  "Send Message"
                )}
              </button>
            </form>

            {isSubmitSuccessful && (
              <div className="mt-3 text-sm text-center">
                <span className={message.startsWith('Success') ? 'text-green-500' : 'text-red-500'}>
                  {message}
                </span>
              </div>
            )}
          </div>

          <div>
            <iframe
              title="Map to Holy Resurrection Orthodox Church"
              src="https://maps.google.com/maps?q=Holy+Resurrection+Antiochian+Orthodox+Church+5910+E+5th+St+Tucson+AZ+85711&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="430"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              style={{ border: 0, borderRadius: '0.5rem' }}
            />
            <p className="mt-3 text-center">
              <a
                href="https://maps.app.goo.gl/kyDN1bQ4g8ZmRmp3A"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Get directions
              </a>
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
