import BirthdayGiftExperience from "./components/BirthdayGiftExperience";

export default function Home() {
  return (
    <main className="flex min-h-[100dvh] w-full items-center justify-center bg-white sm:bg-zinc-50 overflow-x-hidden">
      <div className="w-full max-w-[420px] min-h-[100dvh] sm:min-h-[680px] sm:my-4 sm:rounded-[36px] sm:border sm:border-zinc-200/80 sm:bg-white sm:shadow-[0_20px_60px_rgba(0,0,0,0.06)] bg-white flex flex-col justify-center">
        <BirthdayGiftExperience />
      </div>
    </main>
  );
}
