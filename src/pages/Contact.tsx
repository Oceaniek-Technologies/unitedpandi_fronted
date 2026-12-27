import { Mail, MapPin } from "lucide-react"
import { useState, type ChangeEvent, type FormEvent } from "react"
import toast from "react-hot-toast"
import API_URL from "../content.js"

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")
  const [errorMessage, setErrorMessage] = useState("")

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSuccessMessage("")
    setErrorMessage("")

    try {
      const response = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          message: formData.message.trim(),
        }),
      })
      const data = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(data.message || "Could not send your message. Please try again.")
      }

      setFormData({ name: "", email: "", message: "" })
      setSuccessMessage("Thank you. Your message has been saved and our team will get back to you.")
      toast.success("Message sent")
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not send your message. Please try again."
      setErrorMessage(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div>
      <section className="bg-brand-deep py-16 text-white">
        <div className="page-shell">
          <p className="text-sm font-semibold uppercase tracking-wider text-white/70">Contact</p>
          <h1 className="mt-2 text-4xl font-bold">Speak with United P&I</h1>
          <p className="mt-4 max-w-2xl text-slate-300">
            Send a message, or write directly to the general, claims, or applications desk.
          </p>
        </div>
      </section>

      <section className="page-shell grid gap-10 py-16 lg:grid-cols-2">
        <form className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" onSubmit={handleSubmit}>
          <h2 className="text-xl font-semibold text-brand-deep">Send a message</h2>
          <div className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Name
              <input
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-brand-navy"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Email
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-brand-navy"
                required
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Message
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                className="mt-2 h-32 w-full rounded-lg border border-slate-200 px-3 py-2.5 outline-none focus:border-brand-navy"
                required
              />
            </label>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-brand-red px-5 py-3 text-sm font-semibold text-white hover:bg-[#b01c21] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Sending…" : "Send Message"}
            </button>
            {successMessage && <p className="text-sm text-brand-navy">{successMessage}</p>}
            {errorMessage && <p className="text-sm text-brand-red">{errorMessage}</p>}
          </div>
        </form>

        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-brand-deep">Contact information</h2>
            <div className="mt-5 space-y-4 text-sm text-slate-600">
              <p className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 text-brand-red" />
                Hong Kong, Singapore
              </p>
              <p className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 text-brand-red" />
                <span>
                  General: <a className="text-brand-navy" href="mailto:info@unitedpandi.org">info@unitedpandi.org</a>
                  <br />
                  Claims: <a className="text-brand-navy" href="mailto:claim@unitedpandi.org">claim@unitedpandi.org</a>
                  <br />
                  Applications: <a className="text-brand-navy" href="mailto:apply@unitedpandi.org">apply@unitedpandi.org</a>
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Contact
