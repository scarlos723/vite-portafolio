import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { TerminalWindow } from "./Terminal";

export const Footer = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState(
    "Hola Carlos, vi tu portfolio y me gustaría contactarte...",
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Abrir LinkedIn en nueva pestaña con mensaje copiado
    const linkedInUrl = "https://www.linkedin.com/in/carlos-sanchez-69b277196/";
    navigator.clipboard.writeText(message);
    window.open(linkedInUrl, "_blank");
    setIsOpen(false);
  };

  return (
    <div className="relative">
      {/* Botón principal */}
      <div className="grid place-content-center pb-20">
        <p className="mb-6 text-center font-mono text-sm text-slate-500">
          <span className="text-emerald-400">carlos@aws</span>
          <span>:</span>
          <span className="text-sky-400">~</span>
          <span>$ </span>
          <span className="text-slate-300">echo &quot;¿Hablamos?&quot;</span>
        </p>
        <motion.button
          onClick={() => setIsOpen(true)}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="group inline-flex items-center gap-3 rounded border border-cyan-400/60 px-8 py-4 font-mono text-cyan-300 transition hover:bg-cyan-400/10 hover:shadow-[0_0_24px_rgba(10,186,255,0.45)]"
        >
          <span aria-hidden="true" className="text-emerald-400">
            $
          </span>
          <span>./contactar --linkedin</span>
        </motion.button>
      </div>

      {/* Modal integrado en la página */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
            />

            {/* Contenido del modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 flex items-center justify-center z-50 p-4 pointer-events-none"
            >
              <TerminalWindow
                title="~/contacto/send_message.sh"
                className="w-full max-w-md pointer-events-auto"
              >
                <div className="p-6">
                  <p className="mb-1 text-sm text-slate-500">
                    <span className="text-emerald-400">$</span> ./send_message.sh
                  </p>
                  <h3 className="text-lg font-bold text-white">
                    Enviar mensaje
                  </h3>
                  <p className="mb-5 text-sm text-slate-400">
                    Te redirigiremos a LinkedIn
                  </p>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label
                        htmlFor="footer-message"
                        className="block text-xs text-slate-400 mb-2"
                      >
                        # tu mensaje (se copiará automáticamente)
                      </label>
                      <textarea
                        id="footer-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={4}
                        className="w-full resize-none rounded border border-slate-700 bg-black/60 px-4 py-3 text-sm text-emerald-300 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col-reverse gap-3 text-sm sm:flex-row">
                      <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        className="flex-1 rounded border border-slate-600 px-4 py-3 text-slate-300 transition-colors hover:bg-slate-800"
                      >
                        [ cancelar ]
                      </button>
                      <button
                        type="submit"
                        className="flex-1 rounded border border-cyan-400/60 bg-cyan-400/10 px-4 py-3 font-semibold text-cyan-200 transition hover:shadow-[0_0_20px_rgba(10,186,255,0.4)]"
                      >
                        [ abrir linkedin ]
                      </button>
                    </div>
                  </form>

                  <p className="mt-4 text-center text-xs text-slate-500">
                    El mensaje se copiará al portapapeles para que lo pegues
                    fácilmente
                  </p>
                </div>
              </TerminalWindow>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
