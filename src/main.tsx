import { useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight,
  ArrowLeft,
  Heart,
  Menu,
  X,
  Snowflake,
  Search,
  Check,
  Upload,
} from "lucide-react";
import { cakes, categories, type Cake } from "./products";
import "./style.css";

function Stage({ cake, src }: { cake?: Cake; src?: string }) {
  return (
    <div className="stage">
      <img className="ice" src={`${import.meta.env.BASE_URL}images/ice.png`} alt="" />
      {(src || cake) && (
        <img
          key={src || cake?.id}
          className="cake"
          src={src || `${import.meta.env.BASE_URL}images/${cake?.id}-clean.png`}
          alt={cake?.name || "Ваш торт"}
        />
      )}
    </div>
  );
}
function Brand() {
  return (
    <a className="brand flex items-center gap-3" href={import.meta.env.BASE_URL}>
      <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="" />
      <span>
        Ледяное
        <br />
        блаженство
      </span>
    </a>
  );
}
function Modal({
  children,
  close,
}: {
  children: ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = "";
    };
  }, []);
  return (
    <dialog
      aria-labelledby="modal-title"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="relative">
        <button aria-label="Закрыть" className="close circle" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}

function Preview() {
  const [photo, setPhoto] = useState(""),
    [error, setError] = useState("");
  const sequence = useRef(0);
  async function load(file?: File) {
    if (!file) return;
    const token = ++sequence.current;
    setError("");
    try {
      if (file.type !== "image/png" || file.size > 12 * 1024 * 1024)
        throw Error("Выберите PNG до 12 МБ.");
      const image = await createImageBitmap(file);
      if (token !== sequence.current) {
        image.close();
        return;
      }
      const scale = Math.min(1, 1400 / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const ctx = canvas.getContext("2d")!;
      const { width: w, height: h } = canvas;
      ctx.drawImage(image, 0, 0, w, h);
      image.close();
      const data = ctx.getImageData(0, 0, w, h).data;
      let left = w,
        right = -1,
        top = h,
        bottom = -1;
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          if (data[(y * w + x) * 4 + 3] < 16) continue;
          left = Math.min(x, left);
          right = Math.max(x, right);
          top = Math.min(y, top);
          bottom = Math.max(y, bottom);
        }
      if (right < left) throw Error("В изображении нет видимых пикселей.");
      const crop = ctx.getImageData(
        left,
        top,
        right - left + 1,
        bottom - top + 1,
      );
      canvas.width = crop.width;
      canvas.height = crop.height;
      ctx.putImageData(crop, 0, 0);
      setPhoto(canvas.toDataURL());
    } catch (e) {
      if (token === sequence.current)
        setError(
          e instanceof Error && e.name === "Error"
            ? e.message
            : "Не удалось открыть PNG. Попробуйте другой файл.",
        );
    }
  }
  return (
    <div className="preview">
      <h2 id="modal-title">Фото на пьедестале</h2>
      <p>
        Выберите PNG с прозрачным фоном до 12 МБ. Фото останется в этом окне.
      </p>
      <Stage src={photo} />
      <label className="primary relative">
        <Upload size={19} />
        {photo ? "Заменить фото" : "Выбрать PNG"}
        <input
          aria-label="Выбрать PNG"
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
          type="file"
          accept="image/png"
          onChange={(e) => {
            load(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </label>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
function Details({ cake, close }: { cake: Cake; close: () => void }) {
  const [step, setStep] = useState<"info" | "form" | "done">("info");
  const [error, setError] = useState("");
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
  return (
    <div className="details">
      <div className="showcase">
        <Stage cake={cake} />
      </div>
      <div className="copy">
        <div className="eyebrow">
          {cake.category === "Кубики" ? "Торт из кубиков" : "Круглый торт"}
        </div>
        <h2 id="modal-title">{cake.name}</h2>
        {step === "info" ? (
          <>
            <p>{cake.description}</p>
            <dl>
              {(cake.category === "Кубики"
                ? [
                    ["Объём кубика", "125 мл"],
                    ["Размер кубика", "5 × 5 см"],
                  ]
                : [
                    ["Объём", "1,4 л"],
                    ["Размер", "Ø 21 см, высота 4 см"],
                    ["Порции", "до 12"],
                  ]
              ).map(([key, v]) => (
                <div key={key}>
                  <dt>{key}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <button className="primary" onClick={() => setStep("form")}>
              Оформить заявку <ArrowRight />
            </button>
          </>
        ) : step === "form" ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              if (
                !String(f.get("name")).trim() ||
                !String(f.get("contact")).trim()
              ) {
                setError("Заполните имя и способ связи.");
                return;
              }
              setStep("done");
            }}
          >
            <p>Демозаявка. Данные не отправляются и не сохраняются.</p>
            <label>
              Имя
              <input name="name" required maxLength={70} />
            </label>
            <label>
              Телефон или почта
              <input name="contact" required maxLength={120} />
            </label>
            <label>
              Дата праздника
              <input type="date" name="date" min={today} required />
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="primary">Создать демозаявку</button>
            <button
              type="button"
              className="back"
              onClick={() => setStep("info")}
            >
              Вернуться к описанию
            </button>
          </form>
        ) : (
          <div role="status">
            <Check className="text-amber-200 my-5" />
            <h3>Демозаявка готова</h3>
            <p>Вы прошли все шаги. Заявка не отправлена в кондитерскую.</p>
            <button className="primary mt-7" onClick={close}>
              Закрыть
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function App() {
  const [menu, setMenu] = useState(false),
    [selected, select] = useState<Cake | "preview" | null>(null);
  const [route, setRoute] = useState(() => location.hash.slice(1));
  const [index, setIndex] = useState(0),
    [filter, setFilter] = useState<string>(categories[0]),
    [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("ice-hearts") || "[]");
      return cakes
        .filter((c) => Array.isArray(saved) && saved.includes(c.id))
        .map((c) => c.id);
    } catch {
      return [];
    }
  });
  const page = route;
  const saved = page === "favorites",
    catalog = page === "catalog",
    home = !catalog && !saved;
  const featured = cakes[index];
  const visible = home
    ? cakes.slice(0, 3)
    : cakes.filter(
        (c) =>
          (!saved || favorites.includes(c.id)) &&
          (filter === categories[0] || c.category === filter) &&
          c.name.toLowerCase().includes(query.trim().toLowerCase()),
      );
  function favorite(id: string) {
    const next = favorites.includes(id)
      ? favorites.filter((i) => i !== id)
      : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem("ice-hearts", JSON.stringify(next));
    } catch {}
  }
  useEffect(() => {
    const updateRoute = () => setRoute(location.hash.slice(1));
    window.addEventListener("hashchange", updateRoute);
    if (location.hash === "#about")
      document.getElementById("about")?.scrollIntoView();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("hashchange", updateRoute);
      window.removeEventListener("keydown", key);
    };
  }, []);
  const links = (
    <>
      <a aria-current={home ? "page" : undefined} href={import.meta.env.BASE_URL}>
        Главная
      </a>
      <a aria-current={catalog ? "page" : undefined} href={`${import.meta.env.BASE_URL}#catalog`}>
        Каталог
      </a>
      <a href={`${import.meta.env.BASE_URL}#about`}>О бренде</a>
    </>
  );
  return (
    <>
      <header>
        <div className="wrap flex items-center justify-between">
          <Brand />
          <nav className={menu ? "open" : ""} onClick={() => setMenu(false)}>
            {links}
          </nav>
          <div className="flex items-center gap-4">
            <a
              className="favorites flex items-center gap-2"
              href={`${import.meta.env.BASE_URL}#favorites`}
              aria-label={"Избранное, " + favorites.length}
            >
              <Heart size={20} strokeWidth={1.6} />
              <span>Избранное</span>
              {favorites.length > 0 && <b>{favorites.length}</b>}
            </a>
            <button
              aria-label="Меню"
              aria-expanded={menu}
              className="md:hidden"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <main>
        {home && (
          <section className="hero">
            <div className="wrap heroInner">
              <div className="intro">
                <div className="eyebrow">
                  <Snowflake size={20} />
                  Авторские торты-мороженое
                </div>
                <h1>
                  Ледяное
                  <br />
                  <em>блаженство</em>
                </h1>
                <a className="primary" href={`${import.meta.env.BASE_URL}#catalog`}>
                  Смотреть каталог <ArrowRight size={21} />
                </a>
              </div>
              <div className="gallery">
                <button
                  className="relative w-full"
                  aria-label={"Подробнее о торте «" + featured.name + "»"}
                  onClick={() => select(featured)}
                >
                  <Stage cake={featured} />
                </button>
                <div className="slider">
                  <button
                    className="circle"
                    aria-label="Предыдущий торт"
                    onClick={() => setIndex((index + 2) % 3)}
                  >
                    <ArrowLeft />
                  </button>
                  <button
                    className="slideName"
                    aria-live="polite"
                    onClick={() => select(featured)}
                  >
                    {featured.name}
                  </button>
                  <button
                    className="circle"
                    aria-label="Следующий торт"
                    onClick={() => setIndex((index + 1) % 3)}
                  >
                    <ArrowRight />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
        <section className="wrap collection">
          <div className="flex justify-between items-center gap-3">
            {home ? (
              <>
                <h2>Популярные торты</h2>
                <a className="more" href={`${import.meta.env.BASE_URL}#catalog`}>
                  Весь каталог <ArrowRight size={19} />
                </a>
              </>
            ) : (
              <h1>{saved ? "Избранное" : "Каталог тортов"}</h1>
            )}
          </div>
          {!home && (
            <div className="filters">
              {categories.map((c) => (
                <button
                  key={c}
                  aria-pressed={filter === c}
                  onClick={() => setFilter(c)}
                >
                  {c}
                </button>
              ))}
              <label>
                <Search size={18} />
                <input
                  aria-label="Поиск по названию"
                  type="search"
                  placeholder="Поиск по названию"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
            </div>
          )}
          <div className="products grid md:grid-cols-3 sm:grid-cols-2">
            {visible.map((c) => (
              <article key={c.id}>
                <button
                  className="card w-full text-left"
                  onClick={() => select(c)}
                >
                  <div className="photo">
                    <Stage cake={c} />
                  </div>
                  <div className="caption">
                    <div>
                      <small>
                        {c.category === "Кубики"
                          ? "Торт из кубиков"
                          : "Круглый торт"}
                      </small>
                      <h3>{c.name}</h3>
                    </div>
                    <ArrowRight />
                  </div>
                </button>
                <button
                  className="heart circle"
                  aria-label={
                    (favorites.includes(c.id)
                      ? "Убрать из избранного: "
                      : "В избранное: ") + c.name
                  }
                  aria-pressed={favorites.includes(c.id)}
                  onClick={() => favorite(c.id)}
                >
                  <Heart
                    fill={favorites.includes(c.id) ? "currentColor" : "none"}
                  />
                </button>
              </article>
            ))}
          </div>
          {!visible.length && (
            <div className="empty">
              {saved && !favorites.length ? (
                <>
                  <h3>Здесь появятся любимые торты</h3>
                  <p>Нажмите на сердечко в каталоге, чтобы сохранить торт.</p>
                  <a className="primary" href={`${import.meta.env.BASE_URL}#catalog`}>
                    Открыть каталог
                  </a>
                </>
              ) : (
                <>
                  <h3>Таких тортов пока нет</h3>
                  <button
                    className="primary"
                    onClick={() => {
                      setFilter(categories[0]);
                      setQuery("");
                    }}
                  >
                    Сбросить фильтры
                  </button>
                </>
              )}
            </div>
          )}
        </section>
        {home && (
          <section id="about">
            <div className="wrap about">
              <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Ледяное блаженство" />
              <div>
                <div className="eyebrow">О бренде</div>
                <h2>Ледяное блаженство</h2>
                <p>
                  Мы создаём авторские торты-мороженое. В нашей коллекции есть
                  круглые торты и ярусные композиции из кубиков. В оформлении
                  встречаются сказочные домики, лесные зверята и любимые герои
                  детей.
                </p>
                <a href={`${import.meta.env.BASE_URL}#catalog`} className="more">
                  Выбрать торт <ArrowRight />
                </a>
              </div>
            </div>
          </section>
        )}
      </main>
      <footer>
        <div className="wrap">
          <Brand />
          <div className="footerlinks">
            {links}
            <button onClick={() => select("preview")}>Примерить PNG</button>
          </div>
        </div>
        <p className="wrap">
          Демонстрационный каталог. Названия изделий и подборка популярных
          тортов приведены для примера.
        </p>
      </footer>
      {selected && (
        <Modal close={() => select(null)}>
          {selected === "preview" ? (
            <Preview />
          ) : (
            <Details cake={selected} close={() => select(null)} />
          )}
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
