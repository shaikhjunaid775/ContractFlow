import { motion } from 'framer-motion';
export default function Confirm({ text, onYes, onNo }) {
  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 bg-slate-900/30 grid place-items-center p-4">
    <motion.div initial={{ scale: .95 }} animate={{ scale: 1 }} className="bg-white rounded-2xl p-6 max-w-sm"><p className="text-sm text-slate-700">{text}</p>
      <div className="flex justify-end gap-2 mt-5"><button onClick={onNo} className="px-4 h-9 rounded-full text-sm hover:bg-slate-100">Keep it</button><button onClick={onYes} className="px-4 h-9 rounded-full text-sm bg-red-600 text-white">Delete</button></div></motion.div></motion.div>;
}
