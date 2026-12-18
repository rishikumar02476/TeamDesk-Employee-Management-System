import LoginContent from "./LoginContent";

function Login() {
  return (
    <>
      <style>
        {`
          /* =====================================
             TEAMDESK RESPONSIVE LOGIN
          ===================================== */

          .teamdesk-login-page {
            width: 100%;
            min-height: 100vh;
            min-height: 100dvh;
            background: #ffffff;
          }

          .teamdesk-login-page > div {
            width: 100%;
          }

          /* =====================================
             DESKTOP AND LAPTOP
          ===================================== */

          @media (min-width: 1024px) {

            .teamdesk-login-page > div {
              min-height: 100dvh;
              align-items: stretch;
            }

            /* Left Section */

            .teamdesk-login-page
            > div
            > section:first-of-type {
              min-width: 0;
              padding-top: clamp(16px, 3vh, 36px);
              padding-bottom: clamp(16px, 3vh, 36px);
              padding-left: clamp(32px, 4vw, 72px);
              padding-right: clamp(32px, 4vw, 72px);
            }

            /* Left Branding Content */

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade {
              padding-top: clamp(12px, 2vh, 28px);
              padding-bottom: clamp(12px, 2vh, 28px);
            }

            /* Main Heading */

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade
            > div:first-child
            > h2 {
              font-size: clamp(32px, 5.2vh, 54px);
              line-height: 1.16;
              letter-spacing: -1.3px;
            }

            /* Heading Top Label */

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade
            > div:first-child
            > p:first-child {
              margin-bottom: 14px;
              font-size: 11px;
              letter-spacing: 2.5px;
            }

            /* Heading Description */

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade
            > div:first-child
            > p:last-child {
              font-size: 16px;
              line-height: 1.6;
              margin-top: 14px;
            }

            /* Dashboard Illustration */

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade
            > div:last-child {
              width: 100%;
              max-width: 520px;
              margin-top: clamp(24px, 4vh, 42px);
              margin-bottom: 15px;
            }

            /* Left Footer */

            .teamdesk-login-page
            > div
            > section:first-of-type
            > div:last-child {
              margin-top: 10px;
              flex-shrink: 0;
            }

            /* Right Login Section */

            .teamdesk-login-page
            > div
            > section:last-of-type {
              min-width: 0;
              padding-top: clamp(14px, 2.5vh, 30px);
              padding-bottom: clamp(14px, 2.5vh, 30px);
              padding-left: clamp(32px, 5vw, 80px);
              padding-right: clamp(32px, 5vw, 80px);
            }

            /* Login Form Container */

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade {
              width: 100%;
              max-width: 430px;
              padding-top: 16px;
              padding-bottom: 16px;
            }

            /* Fingerprint Icon */

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div:first-child {
              width: 54px;
              height: 54px;
              margin-bottom: 18px;
            }

            /* Welcome Heading */

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div:nth-child(2) {
              margin-bottom: 22px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div:nth-child(2)
            > h2 {
              font-size: 34px;
              line-height: 1.2;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div:nth-child(2)
            > p {
              margin-top: 8px;
              font-size: 15px;
            }

            /* Login Inputs */

            .teamdesk-login-page form input[type="email"],
            .teamdesk-login-page form input[type="password"],
            .teamdesk-login-page form input[type="text"] {
              height: 50px;
              font-size: 15px;
            }

            .teamdesk-login-page form button[type="submit"] {
              height: 50px;
            }

            /* Login Form Spacing */

            .teamdesk-login-page form {
              display: flex;
              flex-direction: column;
              gap: 17px;
            }

            .teamdesk-login-page form > * {
              margin-top: 0 !important;
              margin-bottom: 0 !important;
            }

            /* OR Divider */

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div.my-7 {
              margin-top: 18px;
              margin-bottom: 18px;
            }

            /* OTP Button */

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > button {
              height: 48px;
              font-size: 15px;
            }

            /* Create Account Section */

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div.mt-7 {
              margin-top: 18px;
            }

            /* Security Information */

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div.mt-8 {
              margin-top: 20px;
              padding: 13px;
            }

            /* Footer */

            .teamdesk-login-page footer {
              flex-shrink: 0;
              padding-top: 5px;
            }

            .teamdesk-login-page footer p {
              font-size: 11px;
              line-height: 17px;
            }
          }

          /* =====================================
             LAPTOP SCREENS
          ===================================== */

          @media
            (min-width: 1024px)
            and (max-height: 800px) {

            /* Dashboard Illustration */

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade
            > div:last-child {
              zoom: 0.85;
              margin-top: 28px;
            }

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade
            > div:first-child
            > h2 {
              font-size: 38px;
            }

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade
            > div:first-child
            > p:last-child {
              font-size: 15px;
              margin-top: 12px;
            }

            /* Login Section */

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade {
              max-width: 410px;
              padding-top: 10px;
              padding-bottom: 10px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div:first-child {
              width: 48px;
              height: 48px;
              margin-bottom: 14px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div:nth-child(2) {
              margin-bottom: 18px;
            }

            .teamdesk-login-page form {
              gap: 14px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div.mt-8 {
              margin-top: 15px;
              padding: 12px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div.my-7 {
              margin-top: 14px;
              margin-bottom: 14px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div.mt-7 {
              margin-top: 14px;
            }
          }

          /* =====================================
             SMALL LAPTOP SCREENS
          ===================================== */

          @media
            (min-width: 1024px)
            and (max-height: 700px) {

            .teamdesk-login-page
            > div
            > section:first-of-type,
            .teamdesk-login-page
            > div
            > section:last-of-type {
              padding-top: 14px;
              padding-bottom: 14px;
            }

            /* Left Content */

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade {
              padding-top: 10px;
              padding-bottom: 10px;
            }

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade
            > div:first-child
            > h2 {
              font-size: 34px;
              line-height: 1.15;
            }

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade
            > div:first-child
            > p:first-child {
              margin-bottom: 10px;
            }

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade
            > div:first-child
            > p:last-child {
              font-size: 14px;
              line-height: 1.5;
              margin-top: 10px;
            }

            /* Smaller Dashboard */

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade
            > div:last-child {
              zoom: 0.72;
              margin-top: 25px;
              margin-bottom: 15px;
            }

            /* Right Form */

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade {
              max-width: 390px;
              padding-top: 8px;
              padding-bottom: 8px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div:first-child {
              width: 42px;
              height: 42px;
              margin-bottom: 10px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div:first-child svg {
              width: 25px;
              height: 25px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div:nth-child(2)
            > h2 {
              font-size: 30px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div:nth-child(2)
            > p {
              font-size: 14px;
              margin-top: 5px;
              line-height: 20px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div:nth-child(2) {
              margin-bottom: 14px;
            }

            .teamdesk-login-page form {
              gap: 12px;
            }

            .teamdesk-login-page form label {
              font-size: 13px;
            }

            .teamdesk-login-page form input[type="email"],
            .teamdesk-login-page form input[type="password"],
            .teamdesk-login-page form input[type="text"] {
              height: 45px;
              font-size: 14px;
            }

            .teamdesk-login-page form button[type="submit"] {
              height: 45px;
              font-size: 15px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > button {
              height: 44px;
              font-size: 14px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div.my-7 {
              margin-top: 11px;
              margin-bottom: 11px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div.mt-7 {
              margin-top: 12px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div.mt-8 {
              margin-top: 12px;
              padding: 10px;
            }

            .teamdesk-login-page footer p {
              font-size: 10px;
              line-height: 15px;
            }

            .teamdesk-login-page footer br {
              display: none;
            }
          }

          /* =====================================
             EXTRA SHORT SCREENS
          ===================================== */

          @media
            (min-width: 1024px)
            and (max-height: 600px) {

            .teamdesk-login-page
            > div
            > section:first-of-type
            > .teamdesk-fade
            > div:last-child {
              zoom: 0.60;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div:first-child {
              display: none;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade
            > div.mt-8 {
              display: none;
            }
          }

          /* =====================================
             MOBILE AND TABLET
          ===================================== */

          @media (max-width: 1023px) {

            .teamdesk-login-page > div {
              min-height: 100dvh;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type {
              width: 100%;
              padding: 24px;
            }

            .teamdesk-login-page
            > div
            > section:last-of-type
            > .teamdesk-fade {
              padding-top: 30px;
              padding-bottom: 30px;
            }

            .teamdesk-login-page footer {
              margin-top: 10px;
            }
          }
        `}
      </style>

      <div className="teamdesk-login-page">

        <LoginContent />

      </div>
    </>
  );
}

export default Login;