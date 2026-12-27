"use client"

import { motion } from "framer-motion"

const Stats = () => {
  return (
    <section className="bg-[#c3382e] py-20 text-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {[
            { number: "15+", label: "Years Experience" },
            { number: "100+", label: "Vessels Managed" },
            { number: "50+", label: "Global Ports" },
            { number: "1000+", label: "Team Members" },
          ].map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="text-center"
            >
              <div className="mb-2 text-4xl font-bold">{stat.number}</div>
              <div className="text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Stats

