'use client'

import React from 'react'

interface BookingStepperHeaderProps {
  currentStep: number
}

const STEPS = [
  { id: 1, num: '01', label: 'Servicio' },
  { id: 2, num: '02', label: 'Especialista' },
  { id: 3, num: '03', label: 'Horario' },
  { id: 4, num: '04', label: 'Datos' },
]

export default function BookingStepperHeader({ currentStep }: BookingStepperHeaderProps) {
  return (
    <div className="mb-6">
      <div className="grid grid-cols-4 gap-2.5">
        {STEPS.map((item) => {
          const isCurrent = currentStep === item.id
          const isCompleted = currentStep > item.id
          return (
            <div key={item.id} className="text-center">
              <div
                className={`h-1.5 rounded-full transition duration-300 mb-2 ${
                  isCurrent
                    ? 'bg-amber-400 shadow-sm shadow-amber-400/50 light:bg-gradient-to-r light:from-slate-800 light:to-slate-950 light:shadow-none'
                    : isCompleted
                    ? 'bg-amber-500/40 light:bg-slate-400'
                    : 'bg-white/10 light:bg-slate-300/70'
                }`}
              />
              <span
                className={`text-[11px] font-medium transition inline-flex items-center justify-center gap-1 ${
                  isCurrent
                    ? 'text-amber-400 font-semibold light:text-slate-950'
                    : isCompleted
                    ? 'text-neutral-300 light:text-slate-700'
                    : 'text-neutral-500 light:text-slate-400'
                }`}
              >
                <span className="hidden sm:inline font-mono text-[10px] opacity-65">{item.num}</span>
                <span className="hidden sm:inline opacity-40">·</span>
                <span>{item.label}</span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
