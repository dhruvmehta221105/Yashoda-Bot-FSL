interface InlineNoticeProps {
  children: React.ReactNode;
  tone?: "neutral" | "error";
}

export function InlineNotice({ children, tone = "neutral" }: InlineNoticeProps) {
  return (
    <p className={`inline-notice notice-${tone}`} role={tone === "error" ? "alert" : "status"}>
      {children}
    </p>
  );
}
