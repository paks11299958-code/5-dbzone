import React, { useEffect, useState } from 'react';
import { SERVICES, TECH_STACK, CASE_STUDIES, SLOGANS } from './constants';
import InstallShortcut from './components/InstallShortcut';

const ChatIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
    <path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/>
  </svg>
);

const AiButton: React.FC<{ onOpenAi: () => void; small?: boolean }> = ({ onOpenAi, small }) => (
  <button type="button" onClick={onOpenAi} className={`btn pri${small ? ' small' : ''}`}><i aria-hidden="true" />AI 상담</button>
);

const Logo: React.FC = () => <a className="logo" href="#" aria-label="디비존"><img src="/brand/dbzone-logo.png" alt="DBZONE 디비존" width="155" height="38" /></a>;
const links = [['/', '사옥 둘러보기'], ['#business', '사업 분야'], ['#services', '오라클 서비스'], ['#technology', '기술 역량'], ['#case-studies', '성공 사례']];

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

const Hero: React.FC<{ onOpenAi: () => void }> = ({ onOpenAi }) => (
  <header className="hero">
    <div className="c">
      <div>
        <div className="eye">{SLOGANS[0]}</div>
        <h1>기술과 운영을 연결하는<br /><b>비즈니스 파트너</b>, 디비존</h1>
        <p className="lede">2003년부터 오라클 데이터베이스를 지켜 온 디비존은<br />인공지능·서버 기술과 쇼핑몰·유통 운영을 함께하는 기업입니다.</p>
        <div className="acts"><AiButton onOpenAi={onOpenAi} /><a className="btn ghost" href="/">사옥 둘러보기</a></div>
        <div className="facts">
          <div><b>2003년</b><span>설립</span></div>
          <div><b>오라클</b><span>데이터베이스 유지보수</span></div>
          <div><b>3개 분야</b><span>서버·인공지능·유통 운영</span></div>
        </div>
      </div>
      <figure><img src="/company/scene.webp" alt="디비존 사옥 그림 — 1층 쇼핑몰·유통, 2층 인공지능·서버, 3층 대표실" width={1400} height={933} /></figure>
    </div>
  </header>
);

const BUSINESS = [
  { img: 'oracle', alt: '사옥 2층 서버 관리 공간', floor: '2층 · 오라클팀·서버관리팀', title: '오라클·서버 기술 지원', text: '서버와 오라클 데이터베이스를 관리하고, 장애 대응부터 성능 개선까지 지원합니다.', tags: ['오라클 기술 지원', '서버 관리'] },
  { img: 'ai', alt: '사옥 2층 인공지능 개발 공간', floor: '2층 · 인공지능개발팀', title: '인공지능 개발', text: '안정적인 서버 운영에 인공지능 기술을 더해, 업무에 필요한 인공지능 서비스를 개발합니다.', tags: ['인공지능 개발', '업무용 인공지능 서비스'] },
  { img: 'shop', alt: '사옥 1층 상품 촬영과 포장 공간', floor: '1층 · 쇼핑몰운영팀·유통지원팀', title: '쇼핑몰·유통 운영', text: '상품 촬영과 쇼핑몰 운영부터 포장·배송 준비와 유통 지원까지 연결합니다.', tags: ['쇼핑몰 운영', '상품 촬영', '물류·유통 지원'] },
];

const Business: React.FC = () => (
  <section className="sec" id="business">
    <div className="c">
      <div className="eye">Business</div>
      <h2>디비존이 하는 일</h2>
      <p className="sub">데이터베이스와 서버를 지키는 기술, 업무에 쓰는 인공지능, 상품을 고객에게 전하는 운영까지 한 회사에서 연결합니다.</p>
      <div className="biz">
        {BUSINESS.map((b) => (
          <article className="bz" key={b.img}>
            <img src={`/company/${b.img}.webp`} alt={b.alt} width={720} height={540} loading="lazy" />
            <div className="t"><small>{b.floor}</small><h3>{b.title}</h3><p>{b.text}</p><div className="tags">{b.tags.map((t) => <span key={t}>{t}</span>)}</div></div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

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
    <section className="sec svc" id="services">
      <div className="c">
        <div className="eye">Oracle Services</div>
        <h2>오라클 데이터베이스 서비스</h2>
        <p className="sub">20년 넘게 이어 온 오라클 전문성으로, 설치부터 유지보수·튜닝·이관까지 데이터베이스의 생애주기 전반을 책임집니다.</p>
        <div className="cards">
          {SERVICES.map((s, i) => (
            <article className="card" key={s.id}>
              <div className="no">{String(i + 1).padStart(2, '0')}</div>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
              <details open={wide} key={String(wide)}>
                <summary>자세히 보기</summary>
                <ul>
                  {s.features.map((f) => {
                    const at = f.indexOf(':');
                    return <li key={f}><b>{f.slice(0, at + 1)}</b> {f.slice(at + 2)}</li>;
                  })}
                </ul>
              </details>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

const Technology: React.FC = () => (
  <section className="sec tech" id="technology">
    <div className="c">
      <div className="eye">Technical Strength</div>
      <h2>오라클 하이엔드 기술 역량</h2>
      <p className="sub">RAC, Data Guard, Exadata 최적화 등 오라클 하이엔드 아키텍처를 다룹니다.</p>
      <div className="tgrid">
        {TECH_STACK.map((t) => <div className="tg" key={t.name}><small>{t.category}</small><h3>{t.name}</h3><p>{t.description}</p></div>)}
      </div>
    </div>
  </section>
);

const CaseStudies: React.FC = () => (
  <section className="sec" id="case-studies">
    <div className="c">
      <div className="eye">Proven Results</div>
      <h2>결과로 증명합니다</h2>
      <div className="cgrid">
        {CASE_STUDIES.map((cs) => (
          <article className="cs" key={cs.client}>
            <small>{cs.industry}</small>
            <h3>{cs.client}</h3>
            <dl><dt>과제</dt><dd>{cs.challenge}</dd><dt>해결</dt><dd>{cs.solution}</dd></dl>
            <div className="res">{cs.result}</div>
          </article>
        ))}
      </div>
    </div>
  </section>
);

const About: React.FC = () => (
  <section className="sec about" id="about">
    <div className="c">
      <div>
        <div className="eye">About · 3층 대표실·회의 공간</div>
        <h2>디비존 소개</h2>
        <p className="sub">디비존은 인공지능·서버 기술과 쇼핑몰·유통 운영을 함께하는 기업입니다. 기술과 운영을 연결해 고객의 성장을 함께합니다.</p>
        <dl className="info">
          <dt>회사명</dt><dd>주식회사 디비존 (DBZone Managed Services Inc.)</dd>
          <dt>설립</dt><dd>2003년</dd>
          <dt>사업 분야</dt><dd>데이터베이스 유지보수, 소프트웨어 개발 및 공급, 쇼핑몰·유통 운영</dd>
          <dt>본사</dt><dd>충청북도 청주시 흥덕구 오송</dd>
        </dl>
      </div>
      <figure><img src="/company/company.webp" alt="사옥 3층 대표실과 회의 공간" width={900} height={474} loading="lazy" /></figure>
    </div>
  </section>
);

const Contact: React.FC<{ onOpenAi: () => void }> = ({ onOpenAi }) => (
  <section className="cta" id="contact">
    <div className="c">
      <h2>전문 엔지니어 상담</h2>
      <p>데이터베이스·서버·인공지능, 무엇이든 편하게 물어보세요.</p>
      <AiButton onOpenAi={onOpenAi} />
    </div>
  </section>
);

const Footer: React.FC = () => (
  <footer>
    <div className="c">
      <div><img src="/brand/dbzone-logo.png" alt="DBZONE 디비존" width="147" height="36" /><InstallShortcut /></div>
      <div><b>DBZone Managed Services Inc.</b><br />본사: 충청북도 청주시 흥덕구 오송<br /><span className="nw">&copy; 2024 DBZone.</span> <span className="nw">Data. Intelligence. Future.</span> <span className="nw">All Rights Reserved.</span></div>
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
      <Business />
      <Services />
      <Technology />
      <CaseStudies />
      <About />
      <Contact onOpenAi={openAi} />
      <Footer />
      <FloatingChat onOpenAi={openAi} />
      <Modal open={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
};

export default App;
