import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

export function FooterNotes() {
  const [notesOpen, setNotesOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);

  return (
    <footer className="rounded-xl border border-[var(--rule)] bg-[var(--sheet)] p-4 sm:p-5 text-xs text-[var(--ink-soft)] grid gap-4">
      <div className="grid gap-3">
        <button
          type="button"
          onClick={() => setNotesOpen((prev) => !prev)}
          aria-expanded={notesOpen}
          aria-controls="footer-notes-list"
          className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-md"
        >
          <span className="text-sm font-bold text-[var(--ink)]">알아두세요</span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-soft)]">
            <span>{notesOpen ? '접기' : '보기'}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-150 ${notesOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </span>
        </button>
        {notesOpen && (
          <ul id="footer-notes-list" className="list-disc space-y-1.5 pl-4 leading-relaxed keep-all">
            <li>
              기간은 발병한 해를 1년 차로 10년 차까지 봅니다. 치료비는 발병한 해와 재발한 해에만 넣었고, 그 사이 정기 외래 진료와 약값은 넣지 않았습니다. 10년으로 잡은 이유는 2대질환 주요치료비·통합 심뇌치료비가 진단 후 10년을 보장하기 때문입니다.
            </li>
            <li>
              중증과 재발을 가정한 예시입니다. 실제 치료는 중증도와 병원, 의사 판단에 따라 다릅니다.
            </li>
            <li>
              뇌혈관·심장질환 산정특례(본인 5%)는 등록 없이 한 번 입원에 최대 30일 적용됩니다. 뇌혈관은 수술을 받았거나, 중증 뇌출혈로 급성기 입원했거나, 뇌경색으로 24시간 안에 도착해 NIHSS 5점 이상일 때, 심장은 수술이나 혈전용해제 투여를 받았을 때입니다. 30일이 넘는 입원과 재활 입원은 일반 입원 본인부담 20%로 계산했습니다.
            </li>
            <li>
              급성기 입원비는 입원 기간에 고르게 나눠 30일까지만 5%를 적용했고, 시술·수술비는 30일 안에 받는 것으로 봤습니다. 본인부담상한제는 1년 단위로 특례·일반 본인부담을 합쳐 적용했습니다.
            </li>
            <li>
              기본 진료비는 질환별 건강보험 1인당 진료비, 시술·수술비는 심평원이 공개한 입원 평균 진료비에서 기본 진료비를 뺀 금액입니다. 비급여는 병원마다 달라 0원으로 두었으니 견적이 있으면 &apos;바꾸기&apos;에서 넣으세요.
            </li>
            <li>
              요양병원 장기 입원, 집에서의 장기 간병, 후유장해로 인한 소득 감소는 넣지 않았습니다. 중증 뇌졸중은 실제 비용이 더 클 수 있습니다.
            </li>
            <li>
              진단비는 처음 진단받을 때 1번 받는 것으로 계산했습니다. 두 번째 진단비처럼 재발을 보장하는 담보는 이 계산에 없습니다.
            </li>
            <li>
              정액 보험금은 입력한 금액을 지급 조건에 맞춰 더한 값입니다. 수술·혈관중재술·혈전용해의 정의, 감액·면책 기간, 병원 등급에 따라 달라질 수 있고, 혈전용해제 없이 기계적 혈전제거술만 받으면 혈전용해치료비에서 빼는 약관도 있습니다.
            </li>
            <li>상담 참고용이며 보험금 지급을 약속하지 않습니다.</li>
          </ul>
        )}
      </div>

      <div className="grid gap-3 border-t border-[var(--rule)] pt-4">
        <button
          type="button"
          onClick={() => setSourcesOpen((prev) => !prev)}
          aria-expanded={sourcesOpen}
          aria-controls="footer-sources-list"
          className="flex w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] rounded-md"
        >
          <span className="text-sm font-bold text-[var(--ink)]">출처</span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink-soft)]">
            <span>{sourcesOpen ? '접기' : '보기'}</span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-150 ${sourcesOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </span>
        </button>
        {sourcesOpen && (
          <ul id="footer-sources-list" className="list-disc space-y-1 pl-4 leading-relaxed keep-all">
          <li>
            뇌졸중·심근경색 발생 건수, 재발 비율, 치명률(2023):{' '}
            <a
              href="https://www.mt.co.kr/thebio/2025/12/30/2025123010085481909"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              질병관리청 2023 심뇌혈관질환 발생통계, 머니투데이
            </a>
          </li>
          <li>
            재개통 치료 16.3%·혈전제거술 10.1%·정맥 혈전용해술 6.1%(2022), 증상 3.5시간 안 병원 도착 26.2%:{' '}
            <a
              href="https://zdnet.co.kr/view/?no=20240425171259"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              대한뇌졸중학회 뇌졸중 팩트시트 2024
            </a>
            ,{' '}
            <a
              href="https://www.medicaltimes.com/Main/News/NewsView.html?ID=1158529"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              메디칼타임즈
            </a>
          </li>
          <li>
            1분마다 뇌세포 190만 개 손상, 혈전용해술 4시간 30분·혈전제거술 6시간:{' '}
            <a
              href="https://www.kukinews.com/article/view/kuk201710280062"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              경희대병원 신경과 허성혁 교수 칼럼, 쿠키뉴스
            </a>{' '}
            / 성인 장애 원인 1위:{' '}
            <a
              href="https://www.mt.co.kr/thebio/2025/10/29/2025102909435221821"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              대한뇌졸중학회, 머니투데이 2025.10
            </a>
          </li>
          <li>
            허혈성심장질환 102.8만 명·부정맥 46.4만 명(2022):{' '}
            <a
              href="https://dailymedi.com/news/news_view.php?wr_id=904581"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              건강보험심사평가원, 데일리메디
            </a>
          </li>
          <li>
            사적 간병률 59.9%(2023)·통합병동 병상 34.4%(2025.6):{' '}
            <a
              href="https://kormedi.com/2825852/"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              병원간호사회 정책 심포지엄, 코메디닷컴
            </a>
            , 간병인 고용 가구 월평균 간병비 370만 원:{' '}
            <a
              href="https://v.daum.net/v/Vm2mVv7vOK"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              한국보건사회연구원
            </a>
          </li>
          <li>
            심뇌혈관 산정특례 대상·기간(V191·V268·V275·V192):{' '}
            <a
              href="https://www.nhis.or.kr/static/html/wbma/c/wbmac0215.html"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              국민건강보험공단 산정특례 안내
            </a>
          </li>
          <li>
            뇌경색 1인당 진료비 370만 원(2022):{' '}
            <a
              href="https://m.dailypharm.com/user/news/21351"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              국민건강보험공단, 데일리팜 2023.12
            </a>
          </li>
          <li>
            뇌내출혈 1인당 진료비 1,017만 원(2021):{' '}
            <a
              href="https://dailypharm.com/user/news/32315"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              국민건강보험공단, 데일리팜 2023.1
            </a>
          </li>
          <li>
            허혈성심장질환 1인당 진료비 121만 원(2022):{' '}
            <a
              href="https://dailymedi.com/news/news_view.php?wr_id=904581"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              건강보험심사평가원, 데일리메디
            </a>
          </li>
          <li>
            관상동맥성형술·우회술 입원 평균 진료비(2021.11):{' '}
            <a
              href="https://www.modoodoc.com/blog/post/483/"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              건강보험심사평가원 자료, 모두닥 정리
            </a>
          </li>
          <li>
            혈전제거술 환자 평균 진료비 약 1,120만 원:{' '}
            <a
              href="https://pmc.ncbi.nlm.nih.gov/articles/PMC9626611"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              국내 급성 뇌경색 재관류치료 연구
            </a>
          </li>
          <li>
            재활병원 한 달 비용 범위:{' '}
            <a
              href="https://v.daum.net/v/Gtfvs3LKxi"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              뇌졸중 재활 치료 비용 정리
            </a>
            , 재활의료기관 뇌졸중 최대 180일:{' '}
            <a
              href="https://kormedi.com/2795232/"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              코메디닷컴
            </a>
          </li>
          <li>
            뇌경색 첫해 의료비 약 3,300만 원, 5년 평균 약 1억 원:{' '}
            <a
              href="https://biz.newdaily.co.kr/site/data/html/2020/04/22/2020042200168.amp.html"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              분당서울대병원 연구, 뉴데일리 2020.4
            </a>
          </li>
          <li>
            뇌졸중 진료 환자 중 뇌경색 44.1만 명·뇌출혈 8.6만 명:{' '}
            <a
              href="https://www.dailypharm.com/user/news/101403"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              국민건강보험공단, 데일리팜
            </a>
          </li>
          <li>
            2대질환 주요치료비 지급 조건(수술·혈전용해·중환자실, 진단 후 10년 연 1회):{' '}
            <a
              href="https://news.bizwatch.co.kr/article/finance/2025/02/14/0040"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              비즈워치 2025.2
            </a>
          </li>
          <li>
            통합보장 10억 원·10년마다 복원 구조:{' '}
            <a
              href="https://dealsite.co.kr/articles/170203"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              딜사이트 2026.10
            </a>
          </li>
          <li>본인부담상한제 2026년 상한액: 보건복지부·국민건강보험공단 고시 기준</li>
          <li>
            간병비:{' '}
            <a
              href="https://www.imaeil.com/page/view/2026101518383861204"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              매일신문 2026.10
            </a>
          </li>
          <li>
            실손 세대별 조건:{' '}
            <a
              href="https://dazabi.com/Content/insurance_guides/index.php"
              target="_blank"
              rel="noreferrer"
              className="text-[var(--accent)] hover:underline"
            >
              실손의료비 1~5세대 비교표
            </a>
          </li>
        </ul>
        )}
      </div>
    </footer>
  );
}
