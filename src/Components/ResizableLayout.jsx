import React from "react";
import { Outlet } from "react-router-dom";

const ResizableLayout = () => {
  return (
    <div className="flex-grow-1 d-flex flex-column" style={{ height: "100%" }}>
      <Outlet />
    </div>
  );
};

export default ResizableLayout;
