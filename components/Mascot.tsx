'use client';

import { motion } from 'framer-motion';

export function Mascot() {
  return (
    <motion.div
      className="mx-auto flex h-56 w-56 items-center justify-center rounded-[3rem] border border-white/10 bg-white text-black shadow-2xl"
      animate={{ y: [0, -14, 0], rotate: [0, -2, 2, 0] }}
      transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      aria-label="Mascot KOGRAPAY"
    >
      <div className="text-center">
        <div className="mx-auto mb-4 flex h-20 w-28 items-center justify-center rounded-[2rem] bg-black text-white">
          <span className="text-3xl font-black">KG</span>
        </div>
        <div className="text-sm font-black tracking-[0.35em]">KOGRAPAY</div>
      </div>
    </motion.div>
  );
}
