import React, { useEffect, useState } from 'react';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// 바탕화면·홈 화면 바로가기. 설치 창을 지원하는 브라우저는 바로 띄우고, 나머지는 메뉴 위치를 안내한다.
const manualGuide = (agent: string) => {
  if (/iPhone|iPad|iPod/i.test(agent)) return '사파리 아래쪽 공유 단추를 누른 뒤 "홈 화면에 추가"를 고르세요.';
  if (/SamsungBrowser/i.test(agent)) return '삼성 인터넷 메뉴(≡)에서 "현재 페이지 추가", "홈 화면"을 고르세요.';
  if (/Android/i.test(agent)) return '브라우저 메뉴(⋮)에서 "홈 화면에 추가"를 고르세요.';
  return '브라우저 주소창 오른쪽의 설치 단추나 메뉴에서 바로가기를 추가하세요.';
};

const InstallShortcut: React.FC = () => {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [guide, setGuide] = useState('');
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    setInstalled(window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);
    const ready = (e: Event) => { e.preventDefault(); setEvent(e as InstallEvent); };
    const done = () => { setInstalled(true); setEvent(null); setGuide(''); };
    window.addEventListener('beforeinstallprompt', ready);
    window.addEventListener('appinstalled', done);
    return () => { window.removeEventListener('beforeinstallprompt', ready); window.removeEventListener('appinstalled', done); };
  }, []);
  if (installed) return null;
  const save = async () => {
    if (!event) { setGuide((g) => (g ? '' : manualGuide(navigator.userAgent))); return; }
    const current = event;
    setEvent(null); // 설치 창은 이벤트 한 번에 한 번만 띄울 수 있다.
    try { await current.prompt(); await current.userChoice; } catch { setGuide(manualGuide(navigator.userAgent)); }
  };
  return <div><button type="button" className="shortcut" onClick={save}>바로가기 저장</button>{guide && <p className="shortcut-guide" role="status">{guide}</p>}</div>;
};
export default InstallShortcut;
