const LoadingSpinner = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100">
      <img src="/logo.svg" alt="United P&I" className="mb-6 h-12 w-auto" />
      <div
        className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-brand-navy"
        role="status"
        aria-label="Loading"
      />
    </div>
  )
}

export default LoadingSpinner
