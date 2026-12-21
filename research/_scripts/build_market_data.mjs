// Assemble research/market_data.json from raw extracts.
import { readFileSync, writeFileSync } from 'node:fs';
const raw = 'C:/Users/Y.CHEHBOUB/PERSONAL__DO_NOT_TOUCH/kids-channel/research/_raw';
const outPath = 'C:/Users/Y.CHEHBOUB/PERSONAL__DO_NOT_TOUCH/kids-channel/research/market_data.json';
const read = (f) => JSON.parse(readFileSync(`${raw}/${f}`, 'utf8'));

const rows = read('analysis_rows.json').rows;
const channelsV2 = read('channels_v2.json');
const classified = read('channel_uploads_classified.json');
const auto1 = read('autocomplete.json');
const auto2 = read('autocomplete_extra.json');

// ---- channels ----
const extra = {
  'Woohoo Storytime': { handle: '@WoohooStorytime', channelId: 'UCOqnAEejGqVwzTBOVz9DhZA', subsVideosLabel: '839 thousand subscribers, 395 videos', latestUpload: '2026-12-12T12:00:12+00:00', description: 'Welcome to Woohoo Storytime! Here, we bring characters to life, share exciting adventures, and teach important life lessons...', note: 'Channel page parsed via oembed author_url because channel header layout differed.' },
};
const channels = [];
for (const [name, c] of Object.entries(classified)) {
  const v2 = channelsV2[name] || {};
  const ex = extra[name] || {};
  const label = ex.subsVideosLabel || v2.subsVideosLabel || '';
  const m = label.match(/(.+?)\s+subscribers?,\s+(.+?)\s+videos?/i);
  const views = c.uploads.map(u => Number(u.views) || 0).sort((a, b) => a - b);
  const longUps = c.uploads.filter(u => u.isShort === false).map(u => Number(u.views) || 0).sort((a, b) => a - b);
  channels.push({
    name,
    handle: ex.handle || v2.handle || '',
    channelId: c.channelId || ex.channelId || v2.channelId || '',
    url: `https://www.youtube.com/${ex.handle || v2.handle || 'channel/' + (c.channelId || v2.channelId)}`,
    subscriberLabel: m ? m[1].trim() : '',
    videoCountLabel: m ? m[2].trim() : '',
    verifiedLabelRaw: label,
    scaleSource: label ? 'VERIFIED: YouTube channel page header (accessed 2026-12-21)' : 'NOT VERIFIED',
    description: (ex.description || v2.description || '').slice(0, 400),
    hasShortsTab: v2.hasShortsTab ?? null,
    isFamilySafe: v2.isFamilySafe ?? null,
    recent15: {
      windowStart: c.uploads.length ? c.uploads[c.uploads.length - 1].published : '',
      windowEnd: c.uploads.length ? c.uploads[0].published : '',
      shorts: c.last15.shorts, longForm: c.last15.longs, classification: 'VERIFIED: /shorts/<id> redirect test per upload (302/303=long, 200=Short), 2026-12-21',
      uploadsPerWeek: c.cadence?.uploadsPerWeek ?? null, medianGapDays: c.cadence?.medianGapDays ?? null,
      medianViews: views.length ? views[Math.floor(views.length / 2)] : null,
      medianViewsLongForm: longUps.length ? longUps[Math.floor(longUps.length / 2)] : null,
      maxViews: views.length ? views[views.length - 1] : null,
      uploads: c.uploads,
    },
  });
}

// ---- topic_videos ----
const seen = new Set();
const topic_videos = [];
for (const r of rows) {
  if (r.filter === 'this_year' && !r.withinYear) continue;
  const key = `${r.filter}|${r.query}|${r.videoId}`;
  if (seen.has(key)) continue; seen.add(key);
  topic_videos.push({
    query: r.query, filter: r.filter, title: r.title, channel: r.channel, url: r.url, videoId: r.videoId,
    published: r.published.slice(0, 10),
    publishedRaw: r.publishedText,
    views: r.views, duration: r.duration, durationSeconds: r.durationSeconds,
    ageDays: r.ageDays, viewsPerDay: r.viewsPerDay,
    withinYear: r.withinYear, isShortLength: r.isShort,
    category: r.meta?.category || '', isFamilySafe: r.meta?.isFamilySafe ?? null,
  });
}

// ---- autocomplete ----
const autocomplete = {};
for (const [k, v] of Object.entries(auto1)) autocomplete[k] = v.suggestions || [];
for (const [k, v] of Object.entries(auto2)) autocomplete[k] = v;

// ---- sources ----
const accessed = '2026-12-21';
const sources = [
  { id: 'yt_search', title: 'YouTube search results pages (6 relevance + 6 "this year" filtered queries)', url: 'https://www.youtube.com/results?search_query=how+do+airplanes+fly+for+kids', accessed_at: accessed, type: 'VERIFIED (direct page fetch, ytInitialData parse)', notes: 'Saved raw HTML/JSON in research/_raw/q*_*.json' },
  { id: 'yt_watch', title: 'YouTube watch pages for 172 unique search-result videos (microformat publishDate, viewCount, lengthSeconds)', url: 'https://www.youtube.com/watch?v=VLpSxHwfU04', accessed_at: accessed, type: 'VERIFIED (direct page fetch)', notes: 'research/_raw/videos/*.json' },
  { id: 'yt_autocomplete', title: 'YouTube/Google autocomplete suggestions (client=firefox&ds=yt)', url: 'https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&hl=en&q=how%20do%20airplanes%20fly%20for%20kids', accessed_at: accessed, type: 'VERIFIED', notes: 'research/_raw/autocomplete.json, autocomplete_extra.json' },
  { id: 'yt_channel_pages', title: 'YouTube channel pages + RSS feeds (last 15 uploads) for 22 channels', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCRFIPG2u1DxKLNuE3y2SjHA', accessed_at: accessed, type: 'VERIFIED', notes: 'research/_raw/channels_v2.json, channel_uploads_classified.json' },
  { id: 'yt_thumbnails', title: 'YouTube thumbnails (i.ytimg.com mqdefault) for 8 videos, visually inspected', url: 'https://i.ytimg.com/vi/VLpSxHwfU04/mqdefault.jpg', accessed_at: accessed, type: 'VERIFIED (visual)', notes: 'research/_raw/thumbs/' },
  { id: 'air_monetization', title: 'AIR Media-Tech — YouTube Monetization Statistics 2026: Data From 300 Channels', url: 'https://air.io/en/air-data-findings/youtube-monetization-statistics-2026', date: '2026-10-01', accessed_at: accessed, type: 'STUDY (first-party YouTube Studio data from partner network; Kids & Teens n<10 channels, directional)' },
  { id: 'air_shorts', title: 'AIR Media-Tech — YouTube Shorts RPM vs Long-Form: How Much Do Shorts Earn in 2026 (274 channels)', url: 'https://air.io/en/air-data-findings/youtube-shorts-rpm-vs-long-form-how-much-do-shorts-earn-in-2026', date: '2026-09-16', accessed_at: accessed, type: 'STUDY (first-party data, 274 channels)' },
  { id: 'air_posting', title: 'AIR Media-Tech — How many videos per month maximize your YouTube RPM? Data from 282 channels', url: 'https://air.io/en/air-data-findings/does-posting-more-on-youtube-hurt-your-rpm', date: '2026-07-14', accessed_at: accessed, type: 'STUDY (first-party data, 282 channels)' },
  { id: 'air_shorts_longform', title: 'AIR Media-Tech — Do YouTube Shorts help your long-form videos? Data from 18,000 channels', url: 'https://air.io/en/audience-growth/do-youtube-shorts-help-your-long-form-videos-grow-data-from-18000-channels', date: '2026-05-28', accessed_at: accessed, type: 'STUDY (18,000 channels, Mar 2025–Mar 2026 snapshot)' },
  { id: 'air_kids_case', title: 'AIR Media-Tech — +33.6% Revenue With Less Long-Form Content, Kids Channel Case Study', url: 'https://air.io/en/creators-spotlight/336-revenue-with-less-long-form-content-kids-channel-case-study', date: '2026-04-23', accessed_at: accessed, type: 'CASE STUDY (single 7.55M-sub channel)' },
  { id: 'im_kids', title: 'InfluencerMetric — How Much Do Kid YouTubers Make? 2026 Real Data', url: 'https://influencermetric.com/blog/how-much-do-kid-youtubers-make', date: '2026-12-14', accessed_at: accessed, type: 'ESTIMATE (third-party calculator band; data reading 13 Dec 2026)' },
  { id: 'coppacalypse', title: 'Johnson, Lin, Zhong & Cooper — COPPAcalypse? The YouTube Settlement\'s Impact on Kids\' Content (Management Science)', url: 'https://doi.org/10.1287/mnsc.2024.05295', date: '2026-05-04', accessed_at: accessed, type: 'PEER-REVIEWED STUDY (abstract via Semantic Scholar API; publisher page returned HTTP 403)' },
  { id: 'yt_mfk_features', title: 'YouTube Help — Features that are turned off on content set as made for kids', url: 'https://support.google.com/youtube/answer/9527654?hl=en', accessed_at: accessed, type: 'PRIMARY PLATFORM POLICY' },
  { id: 'yt_mfk_determine', title: 'YouTube Help — Determining if your content is "made for kids"', url: 'https://support.google.com/youtube/answer/9528076?hl=en', accessed_at: accessed, type: 'PRIMARY PLATFORM POLICY' },
  { id: 'ftc_coppa', title: 'FTC — FTC Finalizes Changes to the Children\'s Privacy Rule (press release)', url: 'https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-finalizes-changes-childrens-privacy-rule-limiting-companies-ability-monetize-kids-data', date: '2025-01-16', accessed_at: accessed, type: 'PRIMARY REGULATORY' },
  { id: 'isr_motion', title: 'Kumar, Viswanathan & Bapna — Attention Trap? How Visual Motion Shapes Children\'s Screen Time and Engagement on Video Platforms (Information Systems Research)', url: 'https://doi.org/10.1287/isre.2023.0718', date: '2026-09-25', accessed_at: accessed, type: 'PEER-REVIEWED STUDY (abstract via Semantic Scholar API)' },
  { id: 'ijse_retention', title: 'García-Martínez et al. — Analyzing STEM video characteristics on viewer engagement (Int. J. of Science Education, Part B)', url: 'https://doi.org/10.1080/21548455.2026.2616740', date: '2026-02-04', accessed_at: accessed, type: 'PEER-REVIEWED STUDY (124 videos, Spanish-speaking STEM channel; abstract via Semantic Scholar API)' },
];

// ---- rpm_evidence ----
const rpm_evidence = [
  { id: 'air_kids_rpm', source: 'AIR Media-Tech, YouTube Monetization Statistics 2026 (300 monetized channels, 3,595 channel-months, May 2025–May 2026)', url: 'https://air.io/en/air-data-findings/youtube-monetization-statistics-2026', date: '2026-10-01', type: 'study (observational, first-party Studio data; Kids & Teens sample <10 channels => directional)', figure: 'Kids & Teens median long-form RPM $0.33 per 1,000 views (P25–P75 $0.16–$0.88)', detail: 'All-niche median RPM $2.30; Education & Science $10.22 (P25–P75 $2.31–$19.50); median channel showed ads on 53% of views; Kids & Teens Q4 RPM lift +22%. Reason given: made-for-kids content cannot serve personalized ads under COPPA.' },
  { id: 'air_shorts_rpm', source: 'AIR Media-Tech, YouTube Shorts RPM vs Long-Form (274 channels)', url: 'https://air.io/en/air-data-findings/youtube-shorts-rpm-vs-long-form-how-much-do-shorts-earn-in-2026', date: '2026-09-16', type: 'study (first-party data)', figure: 'Median Shorts RPM $0.07–$0.20 per 1,000 views in most niches; Music $0.97–$1.48; US-heavy audience ~$0.33 per 1,000', detail: 'Kids & Teens Shorts monetized playback rate 45.7% vs 12.1% for long-form; large Kids & Teens channels need ~2,156 Shorts views to match 1,000 long-form views; sweet spot 1–5 Shorts/month; at 21+ Shorts/month in large Kids channels Shorts revenue share reaches 41%.' },
  { id: 'air_posting_freq', source: 'AIR Media-Tech, How many videos per month maximize your YouTube RPM? (282 channels)', url: 'https://air.io/en/air-data-findings/does-posting-more-on-youtube-hurt-your-rpm', date: '2026-07-14', type: 'study (first-party data)', figure: 'Kids & Teens (large): peak total revenue at 16+ videos/month ($7,575 median); Kids & Teens (medium): peak at 9–15 videos/month ($1,472 median, revenue falls at 16+)', detail: 'Kids & Teens was the only niche where total revenue unambiguously scaled with posting volume at large scale; medium-tier kids revenue-per-video at 1–2/mo $1,040 vs $11 at 16+/mo.' },
  { id: 'air_shorts_longform', source: 'AIR Media-Tech, Do YouTube Shorts help your long-form videos? (18,000 channels, Mar 2025–Mar 2026)', url: 'https://air.io/en/audience-growth/do-youtube-shorts-help-your-long-form-videos-grow-data-from-18000-channels', date: '2026-05-28', type: 'study (first-party data)', figure: 'Long-form-only kids channels have 63% more subscribers at small scale (100K–1M monthly views: 60,100 vs 36,750 median); gap disappears at 10M+ (1,440,000 both); long-only slightly ahead at 50M–100M (4,185,000 vs 4,045,000)', detail: 'Recommendation for small Kids Entertainment channels: long-only; Education: long+Short mix (median Shorts ratio ~38%).' },
  { id: 'air_kids_case', source: 'AIR Media-Tech kids channel case study (7.55M-subscriber channel)', url: 'https://air.io/en/creators-spotlight/336-revenue-with-less-long-form-content-kids-channel-case-study', date: '2026-04-23', type: 'case study (single channel)', figure: 'Long-form uploads 21→11 (-47.6%), Shorts 10→23 (+130%) in a quarter → views +5.5%, revenue +33.6%', detail: 'Single-channel result; not generalizable.' },
  { id: 'im_kids_band', source: 'InfluencerMetric, How Much Do Kid YouTubers Make? 2026 Real Data', url: 'https://influencermetric.com/blog/how-much-do-kid-youtubers-make', date: '2026-12-14', type: 'estimate (third-party calculator)', figure: 'Kids & family calculator band for a US audience: $0.60–$2.20 per 1,000 views; channel pages use $0.25–$4 per 1,000 views; Shorts USA $0.15–$0.33 per 1,000 views', detail: 'Data reading 13 Dec 2026; authors state "for kids channels the low end is usually the honest one" because made-for-kids ads are not personalized.' },
  { id: 'coppacalypse', source: 'Johnson, Lin, Zhong & Cooper (2026), COPPAcalypse? The YouTube Settlement\'s Impact on Kids\' Content, Management Science', url: 'https://doi.org/10.1287/mnsc.2024.05295', date: '2026-05-04', type: 'peer-reviewed study (5,066 top US channels, difference-in-differences)', figure: 'MFK creators produce 18% less content; original content share -9%; manual captioning -28%; viewer ratings -9%; views of MFK channels -20%', detail: 'Post-Jan-2020 privacy restrictions increased concentration of both creation and viewership among top MFK channels — smaller/long-tail creators hurt most.' },
  { id: 'yt_mfk_features', source: 'YouTube Help — made for kids feature restrictions', url: 'https://support.google.com/youtube/answer/9527654?hl=en', accessed_at: accessed, type: 'primary platform policy', figure: 'No personalized ads on kids content; disabled: autoplay on home, cards/end screens, video watermarks, memberships, comments, donate, live chat, merchandise/ticketing, notification bell, miniplayer, Super Chat/Stickers, save to playlist; channel-level: memberships, notification bell, Posts, Ask Studio', detail: 'YouTube states not serving personalized ads may decrease revenue for creators who mark content as made for kids.' },
  { id: 'ftc_coppa_rule', source: 'FTC press release — COPPA Rule final amendments', url: 'https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-finalizes-changes-childrens-privacy-rule-limiting-companies-ability-monetize-kids-data', date: '2025-01-16', type: 'primary regulatory', figure: 'Requires separate verifiable parental consent for targeted advertising/data disclosure; data-retention limits; effective 60 days after Federal Register publication with one year to come into full compliance', detail: 'Raises compliance bar for child-directed services; MFK classification on YouTube is required under the 2019 FTC settlement.' },
];

// ---- limitations ----
const limitations = [
  'Google Trends API returned HTTP 429 (Too Many Requests) from this environment; no Google Trends or external keyword-volume data was collected. Search-demand evidence is limited to YouTube autocomplete suggestions and observed YouTube search rankings.',
  'YouTube watch pages do not display an exact public view count for all videos; views here come from the watch page playerDetails/microformat (exact numeric viewCount) captured 2026-12-21 and will drift daily. publishedDate came from microformat publishDate (exact ISO); ageDays and viewsPerDay are computed against the 2026-12-21 fetch time.',
  'The "this year" filter (sp=EgIIBQ%253D%253D) was honored for 5 of 6 topic queries; for the query "how do airplanes fly" YouTube returned pre-2026 videos, so all "this_year" rows are additionally flagged withinYear (ageDays<=366) and non-matching rows were excluded from recent-only statistics.',
  'YouTube sort-by-upload-date (sp=CAI%3D) had no effect in this environment (results identical to relevance); recency was obtained with the this-week/this-month/this-year filter codes (EgIIAw/EgIIBA/EgIIBQ) instead.',
  'Video captions could not be retrieved: the signed timedtext URL returned HTTP 200 with an empty body (0 bytes) for all 10 tested videos, likely due to IP-binding/PO-token requirements. First-seconds narration was therefore NOT observed directly; hook evidence relies on published research (visual-motion eye-tracking study; first-30-seconds retention study) and on titles/thumbnails/descriptions that were observed.',
  'Thumbnails were visually inspected for 8 videos only (mqdefault copies saved). For video P9Fo0R1PVJ0 (Bobo\'s 100,000 Whys) the thumbnail image served on 2026-12-21 showed a different topic ("SAND -> SUPERCHIP"), so that thumbnail was not used as evidence.',
  '"Learny Bird" could not be resolved: YouTube channel search, YouTube video search and web search returned no channel with that name. It is excluded from the landscape table and listed as unverified.',
  'StoryBots does not have a resolvable standalone YouTube channel via channel search; Netflix Jr. (26.7M subscribers) is used as its YouTube home because its channel description lists StoryBots first.',
  'Subscriber and video counts are the values YouTube surfaced on the channel page header on 2026-12-21 (accessibilityLabel), rounded by YouTube (e.g., "1.76 million subscribers").',
  'Recent format mix and cadence are based on each channel\'s public RSS feed (last 15 uploads only) and /shorts/<id> redirect classification; channels that post compilations/live streams or rarely upload are under-represented, and RSS does not include every upload for heavy publishers.',
  'AIR Media-Tech is a YouTube partner network reporting its own partner channels\' Studio data; its Kids & Teens sample has fewer than 10 channels (flagged directional by AIR itself, indicated with an asterisk on the niche table). All RPM figures are estimates or observational study outputs, not primary YouTube disclosures.',
  'The COPPAcalypse paper page (pubsonline.informs.org) returned HTTP 403; its abstract and publication date were retrieved via the Semantic Scholar Graph API (DOI 10.1287/mnsc.2024.05295). The García-Martínez et al. study is based on one Spanish-speaking STEM channel (124 videos) and is not kids-specific.',
  'WebSearch summaries mentioned additional claims (e.g., a September 2025 Disney COPPA settlement, MTM Jr. Canada survey, exact FTC effective/compliance calendar dates) that were not independently verified from primary pages in this session; they are not used as load-bearing evidence.',
  'Search result rankings are personalized/region-dependent; queries were fetched with hl=en&gl=US and no account cookies, so results reflect an anonymous US-English session on 2026-12-21 and may differ for other sessions.',
];

const data = {
  collected_at: '2026-12-21', collectedAtUtc: new Date().toISOString(),
  queryWindow: { relevanceQueries: ['how do airplanes fly for kids', 'why do planes fly', 'how does lift work for kids', 'four forces of flight for kids', 'how do birds fly for kids', 'how do rockets work for kids'], recentFilterQueries: ['how do airplanes fly for kids', 'how do airplanes fly', 'why do planes fly', 'four forces of flight for kids', 'how do birds fly for kids', 'how do rockets work for kids'] },
  sources, channels, topic_videos, autocomplete, rpm_evidence, limitations,
};
writeFileSync(outPath, JSON.stringify(data, null, 2));
console.log('wrote', outPath, 'channels', channels.length, 'topic_videos', topic_videos.length, 'autocomplete seeds', Object.keys(autocomplete).length, 'sources', sources.length, 'rpm', rpm_evidence.length, 'limitations', limitations.length);
