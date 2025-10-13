"use client";

import { useState } from "react";
import Image from "next/image";

interface FortuneData {
  advice: string;
  quote: string;
  activity: string;
  compliment: string;
}

export default function Home() {
  const [fortune, setFortune] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const fortuneTemplates = [
    "Today's wisdom: {advice}. Remember: {quote}",
    "The stars suggest: {activity}. {compliment}!",
    "Your path ahead: {advice}. A wise person once said: '{quote}'",
    "Fortune smiles upon you! {compliment}. Consider this: {activity}",
    "The universe whispers: {advice}. Your energy today calls for: {activity}",
    "Destiny speaks: {quote}. {compliment}, and perhaps: {activity}",
  ];

  const fetchFortuneData = async (): Promise<FortuneData> => {
    try {
      const [adviceRes, quoteRes, activityRes, complimentRes] =
        await Promise.all([
          fetch("https://api.adviceslip.com/advice"),
          fetch("https://api.quotable.io/random?maxLength=100"),
          fetch("https://www.boredapi.com/api/activity"),
          fetch("https://complimentr.com/api"),
        ]);

      const advice = await adviceRes.json();
      const quote = await quoteRes.json();
      const activity = await activityRes.json();
      const compliment = await complimentRes.json();

      return {
        advice: advice.slip.advice,
        quote: `${quote.content} - ${quote.author}`,
        activity: activity.activity.toLowerCase(),
        compliment: compliment.compliment,
      };
    } catch (error) {
      console.error("Error fetching fortune data:", error);
      return {
        advice: "Trust your instincts today",
        quote:
          "The future belongs to those who believe in the beauty of their dreams - Eleanor Roosevelt",
        activity: "take a moment to appreciate the small things",
        compliment: "You have a wonderful sense of curiosity",
      };
    }
  };

  const generateFortune = async () => {
    setLoading(true);

    try {
      const [data] = await Promise.all([
        fetchFortuneData(),
        new Promise((resolve) => setTimeout(resolve, 2000)),
      ]);
      const randomTemplate =
        fortuneTemplates[Math.floor(Math.random() * fortuneTemplates.length)];

      const fortuneMessage = randomTemplate
        .replace("{advice}", data.advice)
        .replace("{quote}", data.quote)
        .replace("{activity}", data.activity)
        .replace("{compliment}", data.compliment);

      setFortune(fortuneMessage);
    } catch (error) {
      setFortune(
        "The mystical forces are aligned against us today. Please try again later!"
      );
      await new Promise((resolve) => setTimeout(resolve, 2000));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex flex-col items-center justify-center p-8">
      <div className="absolute inset-0 z-0">
        <Image
          src={loading ? "/fortune2.png" : "/fortune1.png"}
          alt="Fortune background"
          className={`object-cover opacity-80 transition-all duration-500 ${
            loading ? "translate-x-0" : ""
          }`}
          fill
          sizes="100vw"
          priority
          key={loading ? "fortune2" : "fortune1"}
        />
      </div>

      <div className="relative m-10 z-10 max-w-2xl mx-auto text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-8 drop-shadow-lg">
          🔮 Fortune Teller
        </h1>

        <div className="bg-black bg-opacity-60 rounded-lg p-8 mb-8 backdrop-blur-sm">
          {fortune ? (
            <p className="text-lg md:text-xl text-white leading-relaxed">
              {fortune}
            </p>
          ) : (
            <p className="text-lg text-gray-300 italic">
              Click the crystal ball to reveal your destiny...
            </p>
          )}
        </div>

        <button
          onClick={generateFortune}
          disabled={loading}
          className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white font-bold py-4 px-8 rounded-full text-xl transition-all duration-300 transform hover:scale-105 disabled:scale-100 shadow-lg"
        >
          {loading ? "🌟 Consulting the stars..." : "🔮 Tell My Fortune"}
        </button>
      </div>
    </div>
  );
}
