import React from "react";
import Image from "next/image";

const Navbar = () => {
  return (
    <div className="fixed top-0 left-0 w-full h-14 flex items-center pl-4 z-50">
      <div className="flex items-center gap-2">
        <Image src="/icons/autify.svg" alt="autify" width={25} height={25} />
        <div className="font-semibold text-white">Autify</div>
      </div>
    </div>
  );
};

export default Navbar;