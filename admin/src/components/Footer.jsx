import React from "react";

const Footer = () => {
  return (
    <footer className="bg-white border-t border-[#E8EFE2] mt-auto">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-gray-500">
        <p>
          © {new Date().getFullYear()} <strong className="text-[#17220E]">Natura Bliss</strong> Admin Console. All rights reserved.
        </p>
        <p>
          Developed by{" "}
          <a
            href="https://jawumitech.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#3b5327] font-semibold hover:underline"
          >
            JawumiTech
          </a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
