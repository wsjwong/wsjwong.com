import { BLOG_PATH } from "@/content.config";
import { slugifyStr } from "./slugify";

/**
 * Get path of a blog post.
 *
 * - includeBase=true  => returns a site-absolute href (BASE_URL aware), e.g. /posts/2025/my-post/
 * - includeBase=false => returns the slug path (no leading slash), e.g. 2025/my-post
 */
export function getPath(id: string, filePath: string | undefined, includeBase = true) {
  const pathSegments = filePath
    ?.replace(BLOG_PATH, "")
    .split("/")
    .filter((path) => path !== "")
    .filter((path) => !path.startsWith("_"))
    .slice(0, -1)
    .map((segment) => slugifyStr(segment));

  const slug = [...(pathSegments ?? []), id.split("/").pop()].join("/");
  if (!includeBase) return slug;

  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}/posts/${slug}/`;
}
