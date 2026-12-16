"use client";
import React, { useState } from "react";
import { cubicBezier, motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 40,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: cubicBezier(0.42, 0, 0.58, 1),
    },
  },
};

const FaqSection = () => {
  const [activeItem, setActiveItem] = useState<number | null>(1);

  const faqItems: FAQItem[] = [
    {
      id: 1,
      question: "কীভাবে কোর্সে ভর্তি হবো?",
      answer:
        "সব কোর্স পেজ থেকে তোমার শ্রেণী ও বিষয়ের কোর্স বেছে নাও, \"ভর্তি হও\" চাপো, তারপর bKash/Nagad-এ পেমেন্ট করো। পেমেন্ট নিশ্চিত হলেই কোর্সটা তোমার ড্যাশবোর্ডে চলে আসবে।",
    },
    {
      id: 2,
      question: "মোবাইল থেকে কি ক্লাস করা যাবে?",
      answer:
        "হ্যাঁ। পুরো সাইট মোবাইল, ট্যাবলেট আর কম্পিউটারে একইভাবে চলে। লাইভ ক্লাস, রেকর্ডেড ভিডিও, পরীক্ষা সবই মোবাইল থেকে দেওয়া যায়।",
    },
    {
      id: 3,
      question: "হোমওয়ার্ক কীভাবে জমা দেবো?",
      answer:
        "খাতায় লিখে মোবাইলে ছবি তুলে আপলোড করবে। শিক্ষক ছবির উপরেই ভুলগুলো দাগিয়ে নম্বর দেবেন, আর তুমি সেই দাগানো খাতা ও মন্তব্য ড্যাশবোর্ডে দেখতে পাবে।",
    },
    {
      id: 4,
      question: "পরীক্ষা কীভাবে হয়?",
      answer:
        "বোর্ড পরীক্ষার মতো MCQ ও সৃজনশীল (CQ) দুই ধরনের পরীক্ষা হয়। MCQ-এর রেজাল্ট সাথে সাথে পাবে, আর সৃজনশীলের খাতা শিক্ষক দেখে নম্বর দেবেন।",
    },
    {
      id: 5,
      question: "অভিভাবক কি সন্তানের অগ্রগতি দেখতে পারবেন?",
      answer:
        "হ্যাঁ। ড্যাশবোর্ডে হোমওয়ার্ক, পরীক্ষার নম্বর আর অধ্যায় অনুযায়ী ভালো ও দুর্বল দিক দেখা যায়।",
    },
    {
      id: 6,
      question: "পাসওয়ার্ড ভুলে গেলে কী করবো?",
      answer:
        "লগইন পেজে \"পাসওয়ার্ড ভুলে গেছেন?\" চাপো। তোমার মোবাইল নম্বরে একটা কোড যাবে, সেটা দিয়ে নতুন পাসওয়ার্ড দিতে পারবে।",
    },
  ];

  const toggleItem = (id: number) => {
    setActiveItem(activeItem === id ? null : id);
  };

  return (
    <div id="faq" className="scroll-mt-28 bg-[#F4F6F8] dark:bg-transparent lg:p-24 p-5 mt-8">
      <div className="text-center mb-10">
        <h1 className="text-[52px] font-semibold text-[#252B37] dark:text-white mb-2">
          সাধারণ প্রশ্ন ও উত্তর
        </h1>
        <p className="text-2xl text-[#6D7179] dark:text-[#B3B3B3] font-medium">
          ভর্তি, ক্লাস, হোমওয়ার্ক ও পরীক্ষা নিয়ে যা জানা দরকার
        </p>
      </div>

      <motion.div
        className="max-w-5xl mx-auto space-y-6"
        variants={containerVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
      >
        {faqItems.map((item) => (
          <motion.div
            key={item.id}
            variants={itemVariants}
            className="bg-white dark:bg-[#211D20] rounded-4xl lg:rounded-[28px] shadow-sm overflow-hidden"
          >
            <button
              onClick={() => toggleItem(item.id)}
              className="w-full px-4 lg:px-6 pt-6 pb-5 flex items-center justify-between text-left cursor-pointer"
            >
              <h3 className="text-base lg:text-xl font-semibold text-neutral-900 dark:text-white pr-3">
                {item.question}
              </h3>
              {activeItem === item.id ? (
                <Minus className="w-5 h-5 lg:w-6 lg:h-6 text-neutral-900 dark:text-white" />
              ) : (
                <Plus className="w-5 h-5 lg:w-6 lg:h-6 text-neutral-900 dark:text-white" />
              )}
            </button>

            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${
                activeItem === item.id ? "max-h-60" : "max-h-0"
              }`}
            >
              <div className="px-4 lg:px-6 pb-5">
                <p className="text-sm lg:text-base font-medium text-[#606060] dark:text-[#B3B3B3]">
                  {item.answer}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default FaqSection;
