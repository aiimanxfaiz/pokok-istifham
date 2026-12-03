import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, X } from 'lucide-react'

export function DetailModal({ node, onClose, onSpeak, speaking }) {
  return (
    <AnimatePresence>
      {node && (
        <motion.div
          className="modal-scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            className="modal-card"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          >
            <button type="button" className="modal-close" onClick={onClose} aria-label="Tutup">
              <X size={16} />
            </button>

            <div className="modal-head">
              <div>
                <span className="modal-badge">{node.category || 'Al-Istifham'}</span>
                <h2 className="arabic modal-arabic">{node.arabic}</h2>
                <p className="modal-malay">{node.malay}</p>
              </div>
            </div>

            <div className="modal-desc">
              <p className="modal-label">Kegunaan &amp; Makna</p>
              <p>{node.description}</p>
            </div>

            <div className="modal-example">
              <div className="modal-example__head">
                <span className="modal-example__label">Contoh Ayat (Tekan untuk dengar)</span>
                <button
                  type="button"
                  className={`modal-speak ${speaking ? 'is-speaking' : ''}`}
                  onClick={() => onSpeak(node)}
                >
                  <Volume2 size={15} />
                  <span>{speaking ? 'Sedang Membaca…' : 'Dengar Suara'}</span>
                </button>
              </div>
              <p className="arabic modal-example__ar">{`«${node.exampleAr}»`}</p>
              <p className="modal-example__ms">{`"${node.exampleMs}"`}</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
