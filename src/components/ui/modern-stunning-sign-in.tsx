"use client";

import { motion, useReducedMotion } from "motion/react";
import YandexLogo from "@/components/ui/yandex-logo"
import SideRays from "@/components/ui/SideRays";

const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const BACK: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Окно входа в стиле SignIn1 с анимацией «вылета» карточки и其内容. */
const SignIn1 = ({ onSignIn, loading = false }: { onSignIn?: () => void; loading?: boolean }) => {
  const reduce = useReducedMotion();

  const rise = (delay: number) => ({
    initial: reduce ? { opacity: 0 } : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.65, ease: EXPO, delay },
  });

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden rounded-xl bg-[#121212]">
      <div className="pointer-events-none absolute inset-0 z-0 opacity-[0.5]">
        <SideRays
          rayColor1="#FFC46B"
          rayColor2="#96c8ff"
          origin="top-right"
          speed={2.5}
          intensity={1.6}
          spread={2}
          density={5}
          followMouse
          intro
          maxDevicePixelRatio={1}
        />
      </div>
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 36, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, ease: EXPO }}
        className="relative z-10 flex w-full max-w-sm flex-col items-center rounded-3xl bg-gradient-to-r from-[#ffffff10] to-[#121212] p-6 sm:p-8 shadow-2xl backdrop-blur-sm"
      >
        <motion.div {...rise(0.12)} className="mb-6 grid h-12 w-12 place-items-center rounded-full bg-white/20 shadow-lg">
          <img src="./favicon.svg" alt="Profit Tracker" className="h-8 w-8" />
        </motion.div>

        <motion.h2 {...rise(0.2)} className="mb-6 text-center text-2xl font-semibold text-white">
          Profit Tracker
        </motion.h2>

        <div className="flex w-full flex-col gap-4">
          <motion.hr {...rise(0.26)} className="opacity-10" />

          <motion.button
            {...rise(0.32)}
            whileHover={reduce ? undefined : { scale: 1.02 }}
            whileTap={reduce ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.45, ease: BACK }}
            onClick={onSignIn}
            disabled={loading}
            className="mb-2 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#232526] to-[#2d2e30] px-5 py-3 text-sm font-medium text-white shadow transition hover:brightness-110 disabled:opacity-60"
          >
            <YandexLogo size={20} />
            {loading ? "Переходим..." : "Войти с Яндексом"}
          </motion.button>

          <motion.div {...rise(0.42)} className="mt-2 w-full text-center">
            <span className="text-xs text-gray-400">
              Без пароля и client_secret — безопасный вход по PKCE
            </span>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export { SignIn1 };
export default SignIn1;
