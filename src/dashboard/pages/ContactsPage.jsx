import { useEffect, useState } from "react"
import { Mail } from "lucide-react"
import { EmptyState, ErrorState, PageHeader, Panel, Skeleton } from "../components/ui"
import { listContacts } from "../lib/api"
import { formatDate } from "../lib/format"

export default function ContactsPage() {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const load = async () => {
    setLoading(true)
    setError("")
    try {
      const body = await listContacts()
      setContacts(Array.isArray(body?.data) ? body.data : [])
    } catch (err) {
      setError(err.message || "Could not load contact messages.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div>
      <PageHeader title="Contact messages" description="Messages sent from the public Contact page." />

      {error && <ErrorState message={error} onRetry={load} />}

      {!error && loading && (
        <Panel>
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </Panel>
      )}

      {!error && !loading && contacts.length === 0 && (
        <EmptyState title="No messages yet" description="New contact form submissions will appear here." />
      )}

      {!error && !loading && contacts.length > 0 && (
        <div className="space-y-4">
          {contacts.map((contact) => (
            <Panel key={contact._id}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-base font-semibold text-slate-900">{contact.name}</p>
                  <a className="mt-1 inline-flex items-center gap-1.5 text-sm text-blue-700" href={`mailto:${contact.email}`}>
                    <Mail className="h-4 w-4" />
                    {contact.email}
                  </a>
                </div>
                <p className="text-sm text-slate-500">{formatDate(contact.createdAt)}</p>
              </div>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{contact.message}</p>
            </Panel>
          ))}
        </div>
      )}
    </div>
  )
}
