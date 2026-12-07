import React, { useState } from 'react';
import { X, Smartphone, Send, MapPin, Phone, Sparkles } from 'lucide-react';

export function SmsSimulatorModal({ isOpen, onClose, onSendSms }) {
  if (!isOpen) return null;

  const [message, setMessage] = useState('NEED WATER SECTOR 3');
  const [phone, setPhone] = useState('+919876543210');
  const [lat, setLat] = useState('23.2100');
  const [lng, setLng] = useState('77.4100');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const presets = [
    {
      title: 'Water Crisis (Task 3 Sample)',
      msg: 'NEED WATER SECTOR 3',
      phone: '+919876543210',
      lat: '23.2100',
      lng: '77.4100'
    },
    {
      title: 'Critical Medical Evacuation',
      msg: 'Heart patient unconscious at Sector 7 House 42, ambulance blocked by water urgent oxygen needed',
      phone: '+919811223399',
      lat: '23.2340',
      lng: '77.4210'
    },
    {
      title: 'Hinglish Rescue Distress',
      msg: 'Paani chat tak aa gaya hai 3 bacche sath hain jaldi boat bhejo Sector 2',
      phone: '+919988112233',
      lat: '23.2250',
      lng: '77.4050'
    },
    {
      title: 'Potential Duplicate Flag',
      msg: 'Water entered Sector 4 Plot 12 ground floor need help',
      phone: '+919765432199',
      lat: '23.2325',
      lng: '77.4128'
    }
  ];

  const handleApplyPreset = (preset) => {
    setMessage(preset.msg);
    setPhone(preset.phone);
    setLat(preset.lat);
    setLng(preset.lng);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;

    setIsSubmitting(true);
    await onSendSms({
      message,
      phone,
      lat: parseFloat(lat),
      lng: parseFloat(lng)
    });
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl transition-colors duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-100 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700/80 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-500/15 text-red-600 dark:text-red-400 rounded-xl border border-red-500/30">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">
                Simulate Incoming SMS Intake
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-mono font-medium">
                Endpoint: POST /simulate/sms
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 bg-white dark:bg-slate-900">
          {/* Quick Presets */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center space-x-1.5 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Quick Demo Test Scenarios</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {presets.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyPreset(p)}
                  className="p-2.5 text-left bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl transition text-xs shadow-sm"
                >
                  <p className="font-bold text-slate-900 dark:text-slate-200">{p.title}</p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{p.msg}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Message Text */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
              SMS Message Payload (English, Hindi, Hinglish)
            </label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="e.g. NEED WATER SECTOR 3"
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 p-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 font-sans shadow-sm"
            />
          </div>

          {/* Phone Number */}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5 mb-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-500" />
              <span>Sender Phone Number (Basic Phone / Non-Smartphone)</span>
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 font-mono shadow-sm"
            />
          </div>

          {/* Coordinates */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5 mb-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>Latitude</span>
              </label>
              <input
                type="number"
                step="any"
                required
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 font-mono shadow-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5 mb-1.5">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>Longitude</span>
              </label>
              <input
                type="number"
                step="any"
                required
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-red-500 font-mono shadow-sm"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-700/80 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center space-x-2 px-5 py-2.5 text-xs font-bold text-white bg-red-600 hover:bg-red-500 rounded-xl transition shadow-md shadow-red-700/20 disabled:opacity-50 active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Transmitting...' : 'Dispatch Simulated SMS'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
