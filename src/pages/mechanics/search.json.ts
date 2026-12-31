// Everything the rules search looks through, one item per heading.
import { sorted } from '../../entries';
import { plain, sectionsOf } from '../../rules';

export async function GET() {
  const items = (await sorted('mechanics')).flatMap((chapter) =>
    sectionsOf(chapter).map(({ title, depth, href, html }) => ({
      title,
      chapter: depth === 1 ? '' : chapter.data.title,
      href,
      text: plain(html),
    })),
  );
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
}
