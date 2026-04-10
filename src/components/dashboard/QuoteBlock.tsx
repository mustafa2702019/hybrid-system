import { motion } from 'framer-motion';

interface Props {
  quote: { text: string; source: string; author: string };
}

export default function QuoteBlock({ quote }: Props) {
  return (
    <motion.div
      className="system-panel p-4 relative overflow-hidden"
      style={{ borderColor: quote.source === 'cote' ? '#00d4ff22' : '#9d4edd22' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
    >
      <div className="absolute top-0 left-0 w-1 h-full"
        style={{ background: quote.source === 'cote' ? '#00d4ff' : '#9d4edd' }} />
      <div className="pl-3">
        <div className="system-font text-xs tracking-widest mb-2"
          style={{ color: quote.source === 'cote' ? '#00d4ff88' : '#9d4edd88' }}>
          {quote.source === 'cote' ? 'AYANOKOJI PROTOCOL' : 'SYSTEM MESSAGE'}
        </div>
        <p className="text-white/80 text-sm italic leading-relaxed mb-2">"{quote.text}"</p>
        <div className="mono-font text-white/30 text-xs">— {quote.author}</div>
      </div>
    </motion.div>
  );
}
