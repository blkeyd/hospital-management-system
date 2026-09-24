"use client"

import { useState, useEffect } from "react";
import Pusher from "pusher-js";

type Notification = {
  message: string;
  type: string;
  time: string;
};

export default function MyNotifications() {
  const [items, setItems] = useState<Notification[]>([]);

  useEffect(() => {
    const pusher = new Pusher(process.env.NEXT_PUBLIC_PUSHER_KEY as string, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER as string,
    });

    const channel = pusher.subscribe("admin-channel");

    channel.bind("admin-event", (data: Notification) => {
      setItems((current) => [data, ...current].slice(0, 5));
    });

    return () => {
      channel.unbind_all();
      pusher.unsubscribe("admin-channel");
      pusher.disconnect();
    };
  }, []);

  function dismiss(index: number) {
    setItems(items.filter((item, i) => i !== index));
  }

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="toast toast-end toast-bottom z-50">
      {items.map((item, index) => (
        <div key={index} className={"alert alert-" + item.type}>
          <span>{item.message}</span>
          <button onClick={() => dismiss(index)} className="btn btn-ghost btn-xs">
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}