import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, RotateCcw, Send, Sparkles, XCircle, Zap } from "lucide-react";
import { cn } from "../../../../lib/utils";
import { useAskAi, useGenerateQuiz } from "../hooks/libraryHooks";
import type { QuizResponse } from "../types/libraryTypes";

const errMessage = (e: unknown) => {
  if (typeof e !== "object" || e === null) return "Something went wrong. Please try again.";

  const error = e as {
    response?: { data?: { message?: string } };
    message?: string;
  };

  return error.response?.data?.message || error.message || "Something went wrong. Please try again.";
};

const SUGGESTIONS = ["Summarize the key points", "What are the main topics covered?"];

interface QA {
  q: string;
  a?: string;
  error?: string;
}

const PILL =
  "inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full text-sm font-medium transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";
const SOFT =
  "bg-[#f0f4f9] text-[#1f1f1f] hover:bg-[#e2e7ee] dark:bg-[#1e1f20] dark:text-[#e3e3e3] dark:hover:bg-[#2b2c2f]";
const SOLID =
  "bg-[#0b57d0] text-white hover:bg-[#0a4cb8] dark:bg-[#a8c7fa] dark:text-[#062e6f] dark:hover:bg-[#bdd5fc]";
const GRADIENT =
  "bg-gradient-to-r from-[#4285f4] via-[#9b72cb] to-[#d96570] bg-clip-text text-transparent";

/* ── Quiz runner: one question at a time ── */
const QuizRunner = ({ quiz, onReset }: { quiz: QuizResponse; onReset: () => void }) => {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [current, setCurrent] = useState(0);
  const [finished, setFinished] = useState(false);

  const total = quiz.questions.length;
  const q = quiz.questions[current];
  if (!q) return null;

  const picked = answers[current];
  const answered = Object.keys(answers).length;
  const score = quiz.questions.reduce(
    (s, item, i) => (answers[i] === item.answerIndex ? s + 1 : s),
    0,
  );

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-neutral-500">
          Question {current + 1} of {total}
        </p>
        <button
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> New quiz
        </button>
      </div>

      {finished && (
        <p className="rounded-2xl px-5 py-4 text-base font-semibold bg-[#f0f4f9] dark:bg-[#1e1f20] text-neutral-900 dark:text-white">
          Score: {score}/{total}
        </p>
      )}

      <p className="text-lg leading-8 text-[#1f1f1f] dark:text-[#e3e3e3]">
        {q.question}
      </p>

      <div className="space-y-3" role="radiogroup" aria-label={q.question}>
        {q.options.map((opt, oi) => {
          const isPicked = picked === oi;
          const right = finished && oi === q.answerIndex;
          const wrong = finished && isPicked && oi !== q.answerIndex;
          return (
            <button
              key={oi}
              role="radio"
              aria-checked={isPicked}
              disabled={finished}
              onClick={() => setAnswers((a) => ({ ...a, [current]: oi }))}
              className={cn(
                "w-full flex items-center justify-between gap-4 text-left text-sm leading-6 px-5 py-4 rounded-2xl border transition",
                !finished && "cursor-pointer",
                isPicked
                  ? "border-[#0b57d0] bg-[#e8f0fe] dark:border-[#a8c7fa] dark:bg-[#1f2a3d]"
                  : "border-neutral-200 dark:border-[#333537]",
                !finished && !isPicked && "hover:bg-[#f0f4f9] dark:hover:bg-[#1e1f20]",
                "text-[#1f1f1f] dark:text-[#e3e3e3]",
                right && "border-emerald-500 bg-emerald-50 dark:border-emerald-500 dark:bg-emerald-950/40",
                wrong && "border-red-500 bg-red-50 dark:border-red-500 dark:bg-red-950/40",
              )}
            >
              <span className="flex-1">{opt}</span>
              {right ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : wrong ? (
                <XCircle className="w-4 h-4 shrink-0" />
              ) : (
                <span
                  className={cn(
                    "h-4 w-4 shrink-0 rounded-full border-2 flex items-center justify-center",
                    isPicked ? "border-[#0b57d0] dark:border-[#a8c7fa]" : "border-neutral-400 dark:border-neutral-500",
                  )}
                >
                  {isPicked && <span className="h-2 w-2 rounded-full bg-[#0b57d0] dark:bg-[#a8c7fa]" />}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {finished && (
        <p className="text-sm leading-7 rounded-2xl px-5 py-4 bg-[#f0f4f9] text-neutral-700 dark:bg-[#1e1f20] dark:text-neutral-300">
          {picked === undefined && "You skipped this one. "}
          {q.explanation}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div className="flex gap-3">
          <button onClick={() => setCurrent((c) => c - 1)} disabled={current === 0} className={cn(PILL, SOFT)}>
            <ArrowLeft className="w-4 h-4" /> Previous
          </button>
          <button onClick={() => setCurrent((c) => c + 1)} disabled={current === total - 1} className={cn(PILL, SOFT)}>
            Next <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {!finished && (
          <button
            onClick={() => {
              setFinished(true);
              setCurrent(0);
            }}
            disabled={answered === 0}
            className={cn(PILL, SOLID, "ml-auto px-8")}
          >
            Finish
          </button>
        )}
      </div>
    </div>
  );
};

/* ── Panel ── */
export const AiPanel = ({ resourceId }: { resourceId: string }) => {
  const [tab, setTab] = useState<"ask" | "quiz">("ask");
  const [question, setQuestion] = useState("");
  const [history, setHistory] = useState<QA[]>([]);
  const [count, setCount] = useState(5);
  const [quiz, setQuiz] = useState<QuizResponse | null>(null);
  const [quizError, setQuizError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const ask = useAskAi();
  const gen = useGenerateQuiz();

  const send = (text: string) => {
    const q = text.trim();
    if (q.length < 3 || ask.isPending) return;
    setQuestion("");
    setHistory((h) => [...h, { q }]);
    ask.mutate(
      { id: resourceId, question: q },
      {
        onSuccess: (res) => {
          setHistory((h) => h.map((x, i) => (i === h.length - 1 ? { ...x, a: res.answer } : x)));
          setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
        },
        onError: (e) =>
          setHistory((h) =>
            h.map((x, i) => (i === h.length - 1 ? { ...x, error: errMessage(e) } : x)),
          ),
      },
    );
  };

  const generate = () => {
    setQuizError("");
    gen.mutate(
      { id: resourceId, count },
      { onSuccess: setQuiz, onError: (e) => setQuizError(errMessage(e)) },
    );
  };

  return (
    <section className="mx-auto w-full max-w-3xl flex flex-col gap-10 py-6 sm:py-10">
      <div role="tablist" className="self-center flex gap-1 p-1 rounded-full bg-[#f0f4f9] dark:bg-[#1e1f20]">
        {(["ask", "quiz"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn(
              "h-9 px-6 rounded-full text-sm font-medium transition cursor-pointer",
              tab === t
                ? "bg-white text-neutral-900 shadow-sm dark:bg-[#37393b] dark:text-white"
                : "text-neutral-500 hover:text-neutral-900 dark:hover:text-white",
            )}
          >
            {t === "ask" ? "Ask" : "Quiz"}
          </button>
        ))}
      </div>

      {tab === "ask" && (
        <div className="flex flex-col gap-8">
          {history.length === 0 ? (
            <div className="space-y-8">
              <div className="space-y-2">
                <h3 className={cn("w-fit text-3xl sm:text-4xl font-medium tracking-tight", GRADIENT)}>Hello there</h3>
                <p className="text-xl sm:text-2xl text-neutral-400 dark:text-neutral-500">
                  What would you like to know about this document?
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {SUGGESTIONS.map((x) => (
                  <button key={x} onClick={() => send(x)} className={cn(PILL, SOFT)}>
                    {x}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-h-[55vh] overflow-y-auto space-y-8 pr-2">
              {history.map((m, i) => (
                <div key={i} className="space-y-6">
                  <div className="ml-auto w-fit max-w-[80%] rounded-3xl rounded-tr-md px-5 py-3 text-sm leading-6 bg-[#f0f4f9] dark:bg-[#1e1f20] text-neutral-900 dark:text-[#e3e3e3]">
                    {m.q}
                  </div>
                  <div className="flex items-start gap-4">
                    <Sparkles
                      className={cn("w-5 h-5 mt-1 shrink-0 text-[#4285f4]", !m.a && !m.error && "animate-pulse")}
                    />
                    <p
                      className={cn(
                        "min-w-0 text-sm leading-7 whitespace-pre-wrap break-words",
                        m.error ? "text-red-600 dark:text-red-400" : "text-neutral-800 dark:text-[#e3e3e3]",
                      )}
                    >
                      {m.a ?? m.error ?? "Reading the document…"}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>
          )}

          <div className="flex items-end gap-3 rounded-[28px] p-2 pl-6 bg-[#f0f4f9] dark:bg-[#1e1f20] focus-within:ring-2 focus-within:ring-[#4285f4]/40">
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(question);
                }
              }}
              rows={1}
              maxLength={1000}
              aria-label="Ask about this document"
              placeholder="Ask about this document"
              className="flex-1 resize-none bg-transparent py-2.5 text-sm leading-6 outline-none text-neutral-900 dark:text-white placeholder:text-neutral-500"
            />
            <button
              onClick={() => send(question)}
              disabled={question.trim().length < 3 || ask.isPending}
              aria-label="Send question"
              className={cn(PILL, SOLID, "w-11 px-0 shrink-0")}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* stays mounted so switching tabs keeps quiz progress */}
      <div className={cn(tab !== "quiz" && "hidden")}>
        {quiz ? (
          <QuizRunner quiz={quiz} onReset={() => setQuiz(null)} />
        ) : (
          <div className="flex flex-col items-center gap-8 text-center">
            <div className="space-y-3">
              <h3 className={cn("text-3xl font-medium tracking-tight", GRADIENT)}>Test yourself</h3>
              <p className="text-sm text-neutral-500">How many questions would you like?</p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {[3, 5, 8, 10].map((n) => (
                <button
                  key={n}
                  aria-pressed={count === n}
                  onClick={() => setCount(n)}
                  className={cn(PILL, "w-14 px-0", count === n ? SOLID : SOFT)}
                >
                  {n}
                </button>
              ))}
            </div>
            <button onClick={generate} disabled={gen.isPending} className={cn(PILL, SOLID, "px-8")}>
              {gen.isPending ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Generating…</>
              ) : (
                <><Zap className="w-4 h-4" /> Start quiz</>
              )}
            </button>
            {quizError && <p className="text-sm text-red-600 dark:text-red-400">{quizError}</p>}
          </div>
        )}
      </div>
    </section>
  );
};