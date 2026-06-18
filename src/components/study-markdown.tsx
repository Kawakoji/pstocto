import ReactMarkdown from "react-markdown";
import { sanitizeStudyText } from "@/lib/sanitize-study-text";

export function StudyMarkdown({ content }: { content: string }) {
  return <ReactMarkdown>{sanitizeStudyText(content)}</ReactMarkdown>;
}
