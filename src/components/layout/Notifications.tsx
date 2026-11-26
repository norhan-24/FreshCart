
"use client";

import { ToastContainer, Bounce } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Notifications() {
  return (
    <ToastContainer
      position="top-right"
      autoClose={5000}
      hideProgressBar={false}
      newestOnTop={false}
      closeOnClick={true}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      closeButton
      theme="light"
      transition={Bounce}
      style={{
        zIndex: 99999,
        fontSize: "14px",
      }}
    />
  );
}
