/* eslint-disable tailwindcss/no-unnecessary-arbitrary-value */
/* eslint-disable tailwindcss/enforces-shorthand */
"use client"

import { motion } from "framer-motion"
import { Shield, CheckCircle, FileText, Wrench, Cpu, ClipboardCheck } from "lucide-react"

const Features = () => {
  const features = [
    {
      icon: <CheckCircle className="h-12 w-12" />,
      title: "Classification Services",
      description: "We expertly guide you through the entire process of compliance – smoothly and hassle-free.",
    },
    {
      icon: <FileText className="h-12 w-12" />,
      title: "Statutory Services",
      description:
        "Ensuring a vessel is certified to comply with national and international regulations for safety and environmental protection.",
    },
    {
      icon: <Shield className="h-12 w-12" />,
      title: "Certification Services",
      description:
        "ClassNR is a recognized organization for certification services, supporting ship owners and Flag State administrations.",
    },
    {
      icon: <Wrench className="h-12 w-12" />,
      title: "Technical Services",
      description: "We provide technical maritime services that involve the maintenance and operation of ships.",
    },
    {
      icon: <Cpu className="h-12 w-12" />,
      title: "Digitalization Services",
      description:
        "We use technologies that improve the efficiency, safety, and sustainability of the shipping industry.",
    },
    {
      icon: <ClipboardCheck className="h-12 w-12" />,
      title: "Verification Services",
      description:
        "Marine Classification Services, enable ClassNR to provide various Industrial Verification Services requiring similar expertise and infrastructure.",
    },
  ]

  return (
    <section className="bg-white py-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12 text-center"
        >
          <h2 className="mb-4 text-4xl">What We Offer</h2>
          <p className="mx-auto max-w-2xl text-[#3d3d3d]">
          Leading the way in maritime services with unwavering excellence and reliability.          </p>
        </motion.div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="rounded-lg p-6 text-center"
            >
              <div className="mb-4 flex justify-center text-[#c3382e]">{feature.icon}</div>
              <h3 className="mb-2 text-xl font-semibold">{feature.title}</h3>
              <p className="text-[#3d3d3d]">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Features

