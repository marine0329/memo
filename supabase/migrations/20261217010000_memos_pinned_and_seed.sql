-- 고정 열 추가, 교육용 정책, 예시 메모 6개 이전
-- 테이블이 비어 있을 때 한 번만 실행한다.

alter table public.memos add column pinned boolean not null default false;

-- 예시 메모가 1~6번을 쓰도록 번호를 1번부터 다시 시작한다
alter table public.memos alter column id restart with 1;

-- 교육용: 로그인 없이 누구나 수정하고 지울 수 있다 (읽기와 추가는 이전 파일의 정책을 그대로 쓴다).
-- 배포하기 전에 로그인을 붙이고 사용자별 정책으로 바꿔야 한다.
create policy "anyone can update memos"
  on public.memos for update
  to anon
  using (true)
  with check (true);

create policy "anyone can delete memos"
  on public.memos for delete
  to anon
  using (true);

-- 앱에 들어 있던 예시 메모 (id 1~6 순서대로)
insert into public.memos (title, category, color, pinned, created_at, body) values
  ('장보기 목록', '개인', 'blue', true, '2026-10-30 08:40:00+09',
   '[{"type":"list","items":[[{"text":"우유"}],[{"text":"계란"}],[{"text":"사과"}],[{"text":"커피 원두"}]]}]'::jsonb),
  ('주간 회의 안건', '업무', 'orange', true, '2026-10-29 16:05:00+09',
   '[{"type":"paragraph","spans":[{"text":"다음 주 월요일 오전 10시 발표 준비"}]}]'::jsonb),
  ('새 앱 아이디어', '아이디어', 'pink', false, '2026-10-30 07:55:00+09',
   '[{"type":"paragraph","spans":[{"text":"메모 앱에 음성 입력 기능 추가하기"}]}]'::jsonb),
  ('독서 기록', '개인', 'green', false, '2026-10-29 22:20:00+09',
   '[{"type":"paragraph","spans":[{"text":"작은 습관의 힘 3장까지 읽음"}]}]'::jsonb),
  ('여행 계획', '개인', 'blue', false, '2026-10-28 13:30:00+09',
   '[{"type":"paragraph","spans":[{"text":"제주도 3박 4일 숙소 알아보기"}]}]'::jsonb),
  ('디자인 리뷰 회의록', '업무', 'blue', true, '2026-10-30 09:12:00+09',
   $json$[
     {"type":"heading","text":"회의 요약"},
     {"type":"paragraph","spans":[{"text":"시안 검수 기준을 팀 규칙으로 정리했다. 목표는 "},{"text":"AI가 구현해도 깨지지 않는 시안","bold":true},{"text":"이다."}]},
     {"type":"subheading","text":"결정한 것"},
     {"type":"list","items":[[{"text":"묶음은 오토레이아웃, 늘어날 것은 Fill"}],[{"text":"색과 간격은 변수로 연결"}],[{"text":"시안은 프레임 링크로 넘기기"}]]},
     {"type":"subheading","text":"다음 할 일"},
     {"type":"paragraph","spans":[{"text":"금요일까지","bold":true},{"text":" 각자 맡은 화면을 채점해 온다. 점수보다 깎인 이유를 먼저 본다."}]},
     {"type":"subheading","text":"남은 질문"},
     {"type":"paragraph","spans":[{"text":"다크 모드 색은 누가 정할지, 아이콘은 직접 그릴지 다음 회의에서 정한다."}]}
   ]$json$::jsonb);
