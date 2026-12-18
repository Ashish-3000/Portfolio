import { Bell, Check, LockKeyhole, Mail } from "lucide-react";
import s from "./Event.module.css";

export default function SubWise({ step }: { step: number }) {
  return (
    <div className={s.scene} aria-hidden="true">
      <div className={s.query}><LockKeyhole /> On device <span>StreamBox</span></div>
      <div className={s.charges}>
        {["Jan", "Feb", "Mar"].map(month => (
          <div key={month} data-status={step > 0 ? "ok" : undefined}>
            <span>03 {month}</span><b>₹199</b>{step > 0 ? <Check /> : <Mail />}
          </div>
        ))}
      </div>
      <div key={step} className={s.result}>
        <span>{["Bank messages", "Monthly charge", "Confirmed", "Next renewal"][step]}</span>
        <strong>{step === 3 && <Bell />}{["3 found", "₹199 / mo", "StreamBox", "03 Apr"][step]}</strong>
      </div>
    </div>
  );
}
