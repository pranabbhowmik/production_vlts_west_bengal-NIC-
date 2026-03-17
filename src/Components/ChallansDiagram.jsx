// // ChallansOverviewModal.jsx
// import { useRef, useEffect } from "react";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { Package, Truck, FileText } from "lucide-react";

// export default function ChallansOverviewModal({ isOpen, onClose }) {
//   const modalRef = useRef(null);
//   const centerRef = useRef(null);
//   const leftRef = useRef(null);
//   const rightRef = useRef(null);
//   const leftArrowRef = useRef(null);
//   const rightArrowRef = useRef(null);

//   useGSAP(
//     () => {
//       if (!isOpen) return;

//       // Reset / initial state
//       gsap.set(modalRef.current, { opacity: 0 });
//       gsap.set(centerRef.current, { opacity: 0, scale: 0.7 });
//       gsap.set([leftRef.current, rightRef.current], { opacity: 0, y: 60 });
//       gsap.set([leftArrowRef.current, rightArrowRef.current], {
//         scaleX: 0,
//         transformOrigin: "center",
//       });

//       const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

//       tl.to(modalRef.current, { opacity: 1, duration: 0.4 })
//         .to(centerRef.current, { opacity: 1, scale: 1, duration: 0.9 }, "-=0.2")
//         .to(
//           [leftArrowRef.current, rightArrowRef.current],
//           { scaleX: 1, duration: 1.1, stagger: 0.2 },
//           "-=0.5",
//         )
//         .to(leftRef.current, { opacity: 1, y: 0, duration: 0.8 }, "-=0.6")
//         .to(rightRef.current, { opacity: 1, y: 0, duration: 0.8 }, "<");
//     },
//     { dependencies: [isOpen] },
//   );

//   if (!isOpen) return null;

//   return (
//     <div
//       style={{
//         position: "fixed",
//         inset: 0,
//         backgroundColor: "rgba(0,0,0,0.6)",
//         zIndex: 1500,
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         padding: "20px",
//       }}
//       onClick={onClose}
//     >
//       <div
//         ref={modalRef}
//         style={{
//           position: "relative",
//           background: "#ffffff",
//           borderRadius: "16px",
//           maxWidth: "960px",
//           width: "100%",
//           maxHeight: "90vh",
//           overflowY: "auto",
//           boxShadow: "0 20px 70px rgba(0,0,0,0.35)",
//           padding: "40px 24px 32px",
//         }}
//         onClick={(e) => e.stopPropagation()}
//       >
//         {/* Close button */}
//         <button
//           onClick={onClose}
//           style={{
//             position: "absolute",
//             top: "16px",
//             right: "20px",
//             fontSize: "32px",
//             background: "none",
//             border: "none",
//             cursor: "pointer",
//             color: "#555",
//             lineHeight: 1,
//           }}
//         >
//           ×
//         </button>

//         <h2
//           style={{
//             textAlign: "center",
//             margin: "0 0 32px",
//             fontSize: "28px",
//             color: "#1f2937",
//           }}
//         >
//           Challans Distribution
//         </h2>

//         <div
//           style={{
//             position: "relative",
//             display: "flex",
//             flexDirection: "column",
//             alignItems: "center",
//             gap: "70px",
//             minHeight: "420px",
//           }}
//         >
//           {/* Center - Total Challans */}
//           <div
//             ref={centerRef}
//             style={{
//               background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
//               color: "white",
//               borderRadius: "20px",
//               padding: "40px 32px",
//               textAlign: "center",
//               width: "280px",
//               maxWidth: "90%",
//               boxShadow: "0 15px 45px rgba(99,102,241,0.3)",
//             }}
//           >
//             <div
//               style={{
//                 margin: "0 auto 20px",
//                 width: "80px",
//                 height: "80px",
//                 background: "rgba(255,255,255,0.18)",
//                 borderRadius: "50%",
//                 display: "flex",
//                 alignItems: "center",
//                 justifyContent: "center",
//               }}
//             >
//               <FileText size={44} strokeWidth={2} />
//             </div>
//             <div style={{ fontSize: "52px", fontWeight: "bold" }}>2850</div>
//             <div style={{ fontSize: "20px", marginTop: "8px", opacity: 0.92 }}>
//               Total Challans
//             </div>
//           </div>

//           {/* Left + Right branches */}
//           <div
//             style={{
//               display: "flex",
//               flexWrap: "wrap",
//               justifyContent: "center",
//               gap: "60px 120px",
//               width: "100%",
//               position: "relative",
//             }}
//           >
//             {/* Procurement */}
//             <div ref={leftRef} style={{ width: "260px", textAlign: "center" }}>
//               <div
//                 style={{
//                   background: "linear-gradient(135deg, #f0f9ff, #e0f2fe)",
//                   border: "1px solid #bfdbfe",
//                   borderRadius: "16px",
//                   padding: "28px 20px",
//                   boxShadow: "0 10px 30px rgba(59,130,246,0.12)",
//                 }}
//               >
//                 <div
//                   style={{
//                     margin: "0 auto 16px",
//                     width: "64px",
//                     height: "64px",
//                     background: "#dbeafe",
//                     borderRadius: "50%",
//                     display: "flex",
//                     alignItems: "center",
//                     justifyContent: "center",
//                   }}
//                 >
//                   <Package size={36} color="#1d4ed8" strokeWidth={2.2} />
//                 </div>
//                 <div
//                   style={{
//                     fontSize: "40px",
//                     fontWeight: "bold",
//                     color: "#1e40af",
//                   }}
//                 >
//                   20
//                 </div>
//                 <div
//                   style={{
//                     fontSize: "19px",
//                     color: "#1e40af",
//                     marginTop: "6px",
//                   }}
//                 >
//                   Procurement
//                 </div>
//               </div>
//             </div>

//             {/* Supply Chain */}
//             <div ref={rightRef} style={{ width: "260px", textAlign: "center" }}>
//               <div
//                 style={{
//                   background: "linear-gradient(135deg, #f0fdfa, #ccfbf1)",
//                   border: "1px solid #a7f3d0",
//                   borderRadius: "16px",
//                   padding: "28px 20px",
//                   boxShadow: "0 10px 30px rgba(16,185,129,0.12)",
//                 }}
//               >
//                 <div
//                   style={{
//                     margin: "0 auto 16px",
//                     width: "64px",
//                     height: "64px",
//                     background: "#d1fae5",
//                     borderRadius: "50%",
//                     display: "flex",
//                     alignItems: "center",
//                     justifyContent: "center",
//                   }}
//                 >
//                   <Truck size={36} color="#065f46" strokeWidth={2.2} />
//                 </div>
//                 <div
//                   style={{
//                     fontSize: "40px",
//                     fontWeight: "bold",
//                     color: "#065f46",
//                   }}
//                 >
//                   30
//                 </div>
//                 <div
//                   style={{
//                     fontSize: "19px",
//                     color: "#065f46",
//                     marginTop: "6px",
//                   }}
//                 >
//                   Supply Chain
//                 </div>
//               </div>
//             </div>

//             {/* Arrows – visible only on larger screens */}
//             <svg
//               style={{
//                 position: "absolute",
//                 inset: 0,
//                 width: "100%",
//                 height: "100%",
//                 pointerEvents: "none",
//                 display: window.innerWidth < 768 ? "none" : "block",
//               }}
//               viewBox="0 0 1000 420"
//               preserveAspectRatio="xMidYMid meet"
//             >
//               <g ref={leftArrowRef}>
//                 <path
//                   d="M 420,190 Q 320,130 260,190"
//                   fill="none"
//                   stroke="#3b82f6"
//                   strokeWidth="5.5"
//                   strokeLinecap="round"
//                 />
//                 <polygon points="260,190 278,178 278,202" fill="#3b82f6" />
//               </g>

//               <g ref={rightArrowRef}>
//                 <path
//                   d="M 580,190 Q 680,250 740,190"
//                   fill="none"
//                   stroke="#10b981"
//                   strokeWidth="5.5"
//                   strokeLinecap="round"
//                 />
//                 <polygon points="740,190 722,178 722,202" fill="#10b981" />
//               </g>
//             </svg>
//           </div>

//           {/* Mobile fallback text */}
//           <div
//             style={{
//               display: window.innerWidth < 768 ? "block" : "none",
//               color: "#4b5563",
//               fontSize: "15px",
//               marginTop: "20px",
//               fontWeight: 500,
//             }}
//           >
//             Procurement ←─────→ Supply Chain
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

import React, { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Package, Truck, FileText } from "lucide-react"; // Lucide icons

// Register GSAP plugins (do this once)
gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

const TotalChallansFlow = () => {
  const containerRef = useRef(null);
  const arrowLeftRef = useRef(null);
  const arrowRightRef = useRef(null);

  useEffect(() => {
    // Animate arrows only once when component is in view
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top 85%",
        toggleActions: "play none none reverse",
      },
    });

    // Draw left arrow from center → Procurement
    tl.fromTo(
      arrowLeftRef.current,
      { drawSVG: "0%" },
      { drawSVG: "100%", duration: 1.2, ease: "power3.out" },
      0.3,
    );

    // Draw right arrow from center → Supply Chain
    tl.fromTo(
      arrowRightRef.current,
      { drawSVG: "0%" },
      { drawSVG: "100%", duration: 1.2, ease: "power3.out" },
      0.5,
    );

    // Optional: subtle scale/pop for cards
    tl.fromTo(
      ".card",
      { scale: 0.85, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.8,
        stagger: 0.2,
        ease: "back.out(1.7)",
      },
      0,
    );

    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="py-12 px-4 md:px-8 max-w-6xl mx-auto flex flex-col items-center"
    >
      {/* Top - Total Challans */}
      <div className="card bg-white shadow-xl rounded-2xl p-8 text-center border border-gray-200 w-full max-w-xs md:max-w-sm mb-16 relative z-10">
        <div className="mx-auto mb-4 p-4 bg-blue-100 rounded-full inline-block">
          <FileText size={48} className="text-blue-600" strokeWidth={1.8} />
        </div>
        <h2 className="text-5xl font-bold text-gray-800 mb-2">2850</h2>
        <p className="text-xl text-gray-600 font-medium">Total Challans</p>
      </div>

      {/* SVG Arrows - positioned absolutely between cards */}
      <svg
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-full h-64 md:h-80 pointer-events-none hidden md:block"
        viewBox="0 0 800 300"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Left curved arrow (to Procurement) */}
        <path
          ref={arrowLeftRef}
          d="M 400 100 Q 250 180 150 220 Q 120 235 100 250"
          fill="none"
          stroke="#3b82f6"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          markerEnd="url(#arrowhead)"
        />

        {/* Right curved arrow (to Supply Chain) */}
        <path
          ref={arrowRightRef}
          d="M 400 100 Q 550 180 650 220 Q 680 235 700 250"
          fill="none"
          stroke="#10b981"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          markerEnd="url(#arrowhead)"
        />

        {/* Arrowhead definition (shared) */}
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="0"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#666" />
          </marker>
        </defs>
      </svg>

      {/* Bottom row - Procurement + Supply Chain */}
      <div className="flex flex-col md:flex-row justify-center items-center gap-12 md:gap-24 w-full mt-8 md:mt-0 relative z-10">
        {/* Procurement */}
        <div className="card bg-white shadow-xl rounded-2xl p-8 text-center border border-gray-200 w-full max-w-xs">
          <div className="mx-auto mb-4 p-4 bg-red-100 rounded-full inline-block">
            <Package size={48} className="text-red-600" strokeWidth={1.8} />
          </div>
          <h3 className="text-5xl font-bold text-gray-800 mb-2">20</h3>
          <p className="text-xl text-gray-600 font-medium">Procurement</p>
        </div>

        {/* Supply Chain */}
        <div className="card bg-white shadow-xl rounded-2xl p-8 text-center border border-gray-200 w-full max-w-xs">
          <div className="mx-auto mb-4 p-4 bg-green-100 rounded-full inline-block">
            <Truck size={48} className="text-green-600" strokeWidth={1.8} />
          </div>
          <h3 className="text-5xl font-bold text-gray-800 mb-2">30</h3>
          <p className="text-xl text-gray-600 font-medium">Supply Chain</p>
        </div>
      </div>

      {/* Mobile fallback text (arrows hidden on small screens) */}
      <div className="md:hidden text-center mt-8 text-gray-500">
        ↓ Procurement (20) & Supply Chain (30) ↓
      </div>
    </div>
  );
};

export default TotalChallansFlow;
