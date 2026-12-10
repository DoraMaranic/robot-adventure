import styles from "./page.module.css";

export default function Home() {
    return (
        <div className={styles.homepage}>
          <header className={styles.header}>
            <p className={styles.name}>RoboPathFinder</p>
            <nav className={styles.headerNav}>
              <a href="#" className={styles.about}>O igri</a>
              <a href="#" className={styles.login}>Prijavi se</a>
              <a href="#" className={styles.register}>Registracija</a>
            </nav>
          </header>

          <main className={styles.mainPage}>
            <div className={styles.mainPageContent}>
              <h1>RoboPath <span>Finder</span></h1>
              <p>Avantura te čeka!</p>
              <button className={styles.startButton}>Započni avanturu</button>
            </div>
          </main>
        </div>
    );
}