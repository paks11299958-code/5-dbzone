import React, { useEffect, useState } from 'react';
import { SERVICES, TECH_STACK, CASE_STUDIES, SLOGANS } from './constants';
import * as Icons from './components/Icons';
import InstallShortcut from './components/InstallShortcut';

const ChatIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>
  </svg>
);

const AiButton: React.FC<{ onOpenAi: () => void; small?: boolean }> = ({ onOpenAi, small }) => (
  <button type="button" onClick={onOpenAi} className={`btn ai${small ? ' small' : ''}`}><ChatIcon />AI 상담</button>
);

const Logo: React.FC = () => <a className="logo" href="#"><span className="tile">DB</span>ZONE</a>;
const links = [['#services', '주요 서비스'], ['#technology', '기술 역량'], ['#case-studies', '성공 사례']];

const Nav: React.FC<{ onOpenAi: () => void }> = ({ onOpenAi }) => (
  <nav className="nav">
    <div className="c">
      <Logo />
      <div className="links">
        {links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}
        <AiButton onOpenAi={onOpenAi} small />
      </div>
    </div>
    <div className="mnav">{links.map(([href, label]) => <a key={href} href={href}>{label}</a>)}</div>
  </nav>
);

const Hero: React.FC<{ onOpenAi: () => void }> = ({ onOpenAi }) => {
  const [before, after] = SLOGANS[1].split(', ');
  const main = '오라클 지원';
  const [lead] = before.split(main);
  return (
    <header className="hero">
      <div className="c">
        <div>
          <div className="pill">{SLOGANS[0]}</div>
          <h1>{lead}<b>{main}</b>,<br />{after}</h1>
          <p className="lede">20년 업력의 오라클 전문성과 차세대 AI 기술의 결합.<br />DBZone은 귀사의 비즈니스 핵심인 데이터를 가장 안전하고 지능적으로 관리합니다.</p>
          <div className="acts"><AiButton onOpenAi={onOpenAi} /><a className="btn ghost" href="#services">서비스 보기</a></div>
        </div>
        <img src="/hero.webp" alt="" width={1400} height={933} />
      </div>
    </header>
  );
};

// 컴퓨터는 세부 항목을 펼치고, 휴대폰은 접어 둔다.
const useWide = () => {
  const [wide, setWide] = useState(() => window.matchMedia('(min-width:901px)').matches);
  useEffect(() => {
    const media = window.matchMedia('(min-width:901px)');
    const change = () => setWide(media.matches);
    media.addEventListener('change', change);
    return () => media.removeEventListener('change', change);
  }, []);
  return wide;
};

const Services: React.FC = () => {
  const wide = useWide();
  return (
    <section className="sec" id="services">
      <div className="c">
        <div className="eye">Our Expertise</div>
        <h2>지능형 데이터 매니지먼트의 4대 핵심 가치</h2>
        <p className="sub">전통적인 DB 기술력부터 미래형 AI 솔루션까지<br />귀사의 비즈니스 안정을 위한 통합 서비스를 제공합니다.</p>
        <div className="cards">
          {SERVICES.map((s) => {
            const Icon = (Icons as any)[s.icon] || Icons.Database;
            return (
              <article className="card" key={s.id}>
                <span className="ic"><Icon /></span>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                <details open={wide} key={String(wide)}>
                  <summary>자세히 보기</summary>
                  <ul>
                    {s.features.map((f) => {
                      const at = f.indexOf(':');
                      return <li key={f}><b>{f.slice(0, at + 1)}</b> <span>{f.slice(at + 2)}</span></li>;
                    })}
                  </ul>
                </details>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

const Technology: React.FC = () => (
  <section className="sec tech" id="technology">
    <div className="c">
      <div className="eye">Technical Strength</div>
      <h2>독보적인 기술 스택.</h2>
      <p className="sub">RAC, Data Guard, Exadata 최적화 등 오라클 하이엔드 아키텍처를 완벽하게 제어합니다.</p>
      <div className="tgrid">
        {TECH_STACK.map((t) => <div className="t" key={t.name}><small>{t.category}</small><h3>{t.name}</h3><p>{t.description}</p></div>)}
      </div>
    </div>
  </section>
);

const emphasize = (text: string) => text.split(/(\d+(?:\.\d+)?%)/).map((part, i) => i % 2 ? <b key={i}>{part}</b> : part);

const CaseStudies: React.FC = () => (
  <section className="sec case" id="case-studies">
    <div className="c">
      <div className="eye">Proven Results</div>
      <h2>숫자와 결과로 증명합니다</h2>
      <div className="cgrid">
        {CASE_STUDIES.map((cs) => (
          <article className="cs" key={cs.client}>
            <small>{cs.industry}</small>
            <h3>{cs.client}</h3>
            <h4>Business Challenge</h4><p>{cs.challenge}</p>
            <h4>DBZone Solution &amp; Result</h4><p>{cs.solution}</p>
            <div className="res">{emphasize(cs.result)}</div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

const Contact: React.FC<{ onOpenAi: () => void }> = ({ onOpenAi }) => (
  <section className="cta" id="contact">
    <div className="c">
      <h2>전문 엔지니어 상담</h2>
      <p>귀사의 데이터베이스 환경을 정밀하게 분석하여 성능 향상 전략을 제안해 드립니다.</p>
      <AiButton onOpenAi={onOpenAi} />
    </div>
  </section>
);

const Footer: React.FC = () => (
  <footer>
    <div className="c">
      <div><Logo /><InstallShortcut /></div>
      <div><b>DBZone Managed Services Inc.</b><br />본사: 충청북도 청주시 흥덕구 오송<br />&copy; 2024 DBZone. Data. Intelligence. Future. All Rights Reserved.</div>
    </div>
  </footer>
);

const FloatingChat: React.FC<{ onOpenAi: () => void }> = ({ onOpenAi }) => {
  const [hover, setHover] = useState(false);
  return (
    <div className="dbz-float-wrap"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}>
      {hover && (
        <div className="dbz-float-bubble">
          <div>담당자 즉시 호출 중</div>
          <div>메일/문자로 실시간 전달됩니다</div>
          <span className="dbz-float-bubble-tail" />
        </div>
      )}
      <button onClick={onOpenAi} className="dbz-float-btn">
        <ChatIcon />
        <span>스마트 알리미</span>
        <span className="dbz-float-dot dbz-float-dot-ping" />
        <span className="dbz-float-dot" />
      </button>
    </div>
  );
};

const Modal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  if (!open) return null;
  return (
    <div className="dbz-modal-scrim" onClick={onClose}>
      <div className="dbz-modal" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="dbz-modal-close">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.5">
            <path d="M18 6 6 18M6 6l12 12"/>
          </svg>
        </button>
        <div className="dbz-modal-avatar">
          <iframe src="/avatar.html" title="AI 상담 캐릭터"
            style={{width:'100%', height:'100%', border:0}} />
        </div>
        <div className="dbz-modal-chat">
          <iframe src="https://bot.dbzone.kr/lead-generation-7o4fpsk"
            title="AI 상담 채팅"
            style={{width:'100%', height:'100%', border:0}} />
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const openAi = () => setIsOpen(true);
  return (
    <div>
      <Nav onOpenAi={openAi} />
      <Hero onOpenAi={openAi} />
      <Services />
      <Technology />
      <CaseStudies />
      <Contact onOpenAi={openAi} />
      <Footer />
      <FloatingChat onOpenAi={openAi} />
      <Modal open={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
};

export default App;
