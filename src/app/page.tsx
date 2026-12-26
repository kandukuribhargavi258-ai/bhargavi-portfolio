import { PortfolioClient } from "@/components/portfolio/PortfolioClient";
import { getRepo } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const data = await getRepo().getPublicPortfolio();
  return <PortfolioClient data={data} />;
}
