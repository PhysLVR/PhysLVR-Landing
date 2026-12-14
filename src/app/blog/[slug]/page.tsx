import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostView } from "@/components/views/post-view";
import { getPost, listPosts } from "@/lib/blog";

export function generateStaticParams() {
  const params = listPosts().map((p) => ({ slug: p.slug }));
  // output:export requires at least one route; the placeholder renders 404
  // (getPost → null → notFound) until the first post is published.
  return params.length ? params : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug, "fa") || getPost(slug, "en");
  if (!post) return {};
  return { title: post.title, description: post.excerpt || undefined };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPost(slug, "fa") || getPost(slug, "en");
  if (!post) notFound();
  return <PostView post={post} />;
}
