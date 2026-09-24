import Image from "next/image";

export default function MyHeader(props: { name: string; message: string }) {
  return (
    <div className="relative mt-4 h-44 overflow-hidden rounded-lg">
      <Image
        src="/hero.png"
        alt="cover"
        width={1500}
        height={1500}
        className="h-44 w-full object-cover"
      />
      <div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-black/80 to-black/30 px-8">
        <h1 className="text-3xl font-bold text-white">{props.name}</h1>
        <p className="mt-1 text-white/80">{props.message}</p>
      </div>
    </div>
  );
}