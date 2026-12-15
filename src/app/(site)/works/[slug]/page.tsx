import type { Metadata } from 'next'
import { draftMode, headers } from 'next/headers'
import { notFound } from 'next/navigation'

import { StructuredData } from '@/components/seo/StructuredData'
import { LivePreviewRefresh } from '@/components/site/LivePreviewRefresh'
import { EmptyState, PageCTA, PageHero, PageSection } from '@/components/site/PageFoundation'
import { RepoStats } from '@/components/site/RepoStats'
import { getGitHubRepoStatsByUrl } from '@/lib/github-repo'
import { createPageMetadata } from '@/lib/metadata'
import { resolveLivePreviewBaseURL } from '@/security/payload-origins'
import { VisualEditing, payloadEditable } from '@payload-inline-visual-editor/react'

import { getPublishedWorkBySlug } from '@/lib/payload-content'
import { createWorkStructuredData } from '@/lib/structured-data'

export const revalidate = 300

type DetailPageProps = {
  params: Promise<{ slug: string }>
}

function formatDate(value?: string | null) {
  if (!value) return 'Published'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Published'
  return new Intl.DateTimeFormat('ja-JP', { dateStyle: 'long' }).format(date)
}

export async function generateMetadata({ params }: DetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const work = await getPublishedWorkBySlug(slug)

  if (!work) return { robots: { index: false, follow: false } }

  return createPageMetadata({
    title: work.title,
    description: work.summary,
    path: `/works/${encodeURIComponent(work.slug)}`,
  })
}

export default async function WorkDetailPage({ params }: DetailPageProps) {
  const { slug } = await params
  const { isEnabled: isDraft } = await draftMode()
  const work = await getPublishedWorkBySlug(slug, { draft: isDraft })
  if (!work) notFound()
  const repoStats = await getGitHubRepoStatsByUrl([work.githubUrl])

  const mediaCount = work.gallery?.length ?? 0

  // The visual editor SDK and the Live Preview listener both derive the
  // trusted admin origin from serverURL, so it must be the origin this page
  // was actually requested on (the Deploy Preview origin while editing),
  // not the canonical production URL — with the production URL the admin's
  // handshake is dropped as cross-origin and "Edit on page" stays disabled.
  const serverURL = resolveLivePreviewBaseURL(await headers())

  return (
    <>
      {isDraft ? (
        <>
          <VisualEditing draft serverURL={serverURL} />
          <LivePreviewRefresh serverURL={serverURL} />
        </>
      ) : null}
      <main
        id="main-content"
        className="route-page detail-page"
        {...(isDraft ? payloadEditable.scope({ collection: 'works', id: work.id }) : {})}
      >
        <StructuredData data={createWorkStructuredData(work)} />
        <a className="detail-back-link" href="/works">
          <span aria-hidden="true">←</span> All works
        </a>
        <PageHero
          index="WORK / DETAIL"
          title={isDraft ? <span {...payloadEditable('title')}>{work.title}</span> : work.title}
          description={<p {...(isDraft ? payloadEditable('summary') : {})}>{work.summary}</p>}
          signal="CASE STUDY / BUILD"
        />
        <PageSection
          title="Project profile"
          description={<p>役割、現在の状態、公開日、使用している技術です。</p>}
        >
          <dl className="detail-facts">
            <div>
              <dt>Role</dt>
              <dd {...(isDraft ? payloadEditable('role') : {})}>{work.role}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd {...(isDraft ? payloadEditable('projectStatus') : {})}>{work.projectStatus}</dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>{formatDate(work.publishedAt)}</dd>
            </div>
            <div>
              <dt>Media</dt>
              <dd>
                {mediaCount > 0 ? `${mediaCount} asset${mediaCount === 1 ? '' : 's'}` : 'None'}
              </dd>
            </div>
          </dl>
        </PageSection>
        <PageSection title="Technology" description={<p>この制作物で使っている主要スタック。</p>}>
          <ul
            className="detail-tags"
            aria-label="Technology stack"
            {...(isDraft ? payloadEditable.container('stack') : {})}
          >
            {work.stack.map((technology, index) => (
              <li key={technology} {...(isDraft ? payloadEditable(`stack.${index}`) : {})}>
                {technology}
              </li>
            ))}
          </ul>
        </PageSection>
        <PageSection title="Highlights" description={<p>実装・設計のポイントです。</p>}>
          {work.highlights && work.highlights.length > 0 ? (
            <ul
              className="detail-list"
              {...(isDraft ? payloadEditable.container('highlights') : {})}
            >
              {work.highlights.map((highlight, index) => (
                <li key={highlight} {...(isDraft ? payloadEditable(`highlights.${index}`) : {})}>
                  {highlight}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState title="ハイライトを準備中です">
              公開され次第、こちらに掲載します。
            </EmptyState>
          )}
        </PageSection>
        <PageSection
          title="Case study"
          description={<p>このプロジェクトの背景、判断、成果をまとめています。</p>}
        >
          {work.caseStudy ? (
            <div className="detail-prose">
              <p {...(isDraft ? payloadEditable('caseStudy') : {})}>{work.caseStudy}</p>
            </div>
          ) : (
            <EmptyState title="ケーススタディを準備中です">
              公開され次第、こちらに掲載します。
            </EmptyState>
          )}
        </PageSection>
        {(work.githubUrl || work.liveUrl) && (
          <PageSection title="Links" description={<p>ソースコードや公開サイトはこちらから。</p>}>
            {work.githubUrl ? <RepoStats stats={repoStats.get(work.githubUrl)} /> : null}
            <div className="detail-actions">
              {work.githubUrl && (
                <a href={work.githubUrl} target="_blank" rel="noreferrer">
                  Open GitHub <span aria-hidden="true">↗</span>
                </a>
              )}
              {work.liveUrl && (
                <a href={work.liveUrl} target="_blank" rel="noreferrer">
                  Open live site <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </PageSection>
        )}
        <PageCTA
          title="実装の裏側も読む"
          body="技術的な判断や開発ログはBlogにまとめています。"
          href="/blog"
          label="Open Blog"
        />
      </main>
    </>
  )
}
