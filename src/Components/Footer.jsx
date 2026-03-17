import React, { useEffect, useState } from "react";

const Footer = ({ onToggleSidebar }) => {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString("en-IN", {
        hour12: false,
      });
      const offsetMinutes = now.getTimezoneOffset();
      const absOffset = Math.abs(offsetMinutes);
      const hours = String(Math.floor(absOffset / 60)).padStart(2, "0");
      const minutes = String(absOffset % 60).padStart(2, "0");
      const sign = offsetMinutes <= 0 ? "+" : "-";
      setCurrentTime(`${timeString} (GMT${sign}${hours}:${minutes})`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer className="text-center p-2 bgs-primary text-white footer px-4">
      <div className="d-flex justify-content-between align-items-center gap-4">
        <div
          className="sidebar fs-14"
          onClick={onToggleSidebar}
          style={{ cursor: "pointer" }}
        >
          <i className="bx bx-sidebar fs-14 text-white"></i>
        </div>
        <div className="footer-text flex-grow-1 text-center">
          <a
            href="https://food.wb.gov.in/"
            target="_blank"
            className="text-white text-decoration-none"
          >
            &copy; 2025 Department of Food and Supplies, Govt of WB
          </a>
        </div>
        <div className="d-flex align-items-center gap-2 fs-12">
          <i className="bx bx-time-five"></i>
          <span
            style={{
              display: "inline-block",
              minWidth: "130px",
              textAlign: "center",
            }}
          >
            {currentTime}
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
