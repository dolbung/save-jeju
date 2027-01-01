# Save Jeju · 세이브제주

2026년 12월 25일 진도 해상 선박 충돌 이후 제주 해안의 기름 유입과 방제 상황을 정리하는 비공식 현황판입니다. 사고 지점과 해안별 기록, 위성사진, 수거량, 기관 발표, 자원봉사 안내를 한 화면에서 볼 수 있습니다.

> 이 저장소에 포함된 수거 집계의 기준 시각은 2027년 1월 1일 낮 12시(한국 시각)입니다. 최신 현장 통제와 봉사 모집 여부는 관계 기관에서 확인하세요.

## 실행하기

Node.js 24 이상에서 별도 패키지 설치나 API 키 없이 실행할 수 있습니다.

```sh
git clone https://github.com/dolbung/save-jeju.git
cd save-jeju
npm test
npm run dev
```

브라우저에서 [현황판 열기](http://127.0.0.1:5173/). 서버를 종료하려면 Ctrl+C를 누르세요. 외부 기사와 위성사진을 가져오려면 인터넷 연결이 필요합니다. 로컬 서버는 메모리 내 SQLite를 사용하므로 서버가 종료되면 자동 수집한 목록은 초기화됩니다.

## 무엇을 볼 수 있나요?

- **피해 지도**에서 진도와 제주 주변의 기름 발견 지점을 누르면 지역별 기록과 근거 자료를 볼 수 있습니다. 보도 지점은 대략적인 위치이며 오염 면적이나 현재 출입 가능 여부를 나타내지 않습니다.
- **위성사진 비교**에서 날짜를 고르고 가운데 선을 움직이거나 하루씩 재생해 보세요. 지도 위 점은 현장 기록에서 가져왔습니다. 구름과 파도 때문에 사진만으로 기름의 이동과 방제 효과를 확정할 수 없습니다. 직접 선택한 사진은 브라우저 안에서만 처리합니다.
- **관련 기사와 발표**는 접속 중 한국 시각 매시 첫 요청에 공개 게시판과 뉴스 피드를 확인합니다. 다시 접속하면 제공처의 최신 목록에서 놓친 글을 찾습니다. 이미 내려간 글은 누락될 수 있습니다. 키워드 필터와 중복 제거에 AI를 사용하지 않습니다.
- **수거량과 방제율**은 출처를 검토한 뒤 별도로 갱신합니다. 폐유에는 해수가 섞여 있으므로 추정 유출량으로 나눠 방제율을 계산하지 않습니다.

## 구성과 운영

| 파일 | 역할 |
| --- | --- |
| `index.html`, `main.js`, `style.css` | 종합 현황, 누적 수거량, 공지와 봉사 안내 |
| `map.js`, `coast.js` | 보고 지점과 해안선 |
| `observe.js`, `observe.css` | 날짜별 사진 비교, 레이더 관측 목록과 기사 보기 |
| `status.json`, `reports.json` | 수동 검토한 집계, 근거 링크와 기관 발표 |
| `worker.mjs`, `schema.sql` | 위성사진 조회, 기사 수집, 저장 테이블 |
| `verify.mjs`, `service-test.mjs` | 데이터와 출처, 재접속, 중복 방지, 수집 오류 처리 검사 |

`npm run build`는 웹 리소스를 포함한 Worker 진입점 `dist/server/index.js`를 생성합니다. 외부 배포 시에는 본인 소유 D1 데이터베이스에 `schema.sql`을 적용하고 `DB` 이름으로 연결하세요. 위성사진 캐시를 쓰려면 R2 버킷을 `BUCKET`으로 연결합니다. 서버 기능을 모두 사용하려면 Worker 또는 로컬 서버가 필요합니다. 개인 배포 설정과 수집 데이터베이스는 저장소에 포함하지 않았습니다.

새 집계는 `status.json`의 `observations`에 날짜순으로 추가하고 출처 키와 `revision`을 함께 반영하세요. 폐유는 L, 폐기물은 톤 단위입니다. 공식 방제율이 확인되기 전까지 `rate`는 `null`로 유지합니다. 게시 전 `npm test`로 참조 관계를 확인하세요.

## 자료 출처

- [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/access-basics/)의 NOAA-20 VIIRS, Aqua MODIS 자연색 영상과 [ASF](https://docs.asf.alaska.edu/api/basics/)의 Sentinel-1 관측 기록
- [통계청 2013 행정구역 경계](https://github.com/southkorea/southkorea-maps/tree/master/kostat/2013/json)를 가공한 해안선
- [Pretendard Variable](https://github.com/orioncactus/pretendard) · [SIL Open Font License](OFL.txt)
- 기사와 발표 원문은 현황판의 **자료 출처**에서 확인할 수 있습니다. 각 제공처의 이용 조건을 확인하세요. [연합뉴스 RSS](https://www.yna.co.kr/rss/index)는 개인·비상업용으로 사용합니다.
