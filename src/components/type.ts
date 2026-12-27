/**
 * The site's titles and long text, each one size everywhere. The sizes themselves are in globals.css (`--text-*`); components
 * use only those names (text-xs to text-6xl), never a size of their own.
 */

/** The title of a page. The home page has its own, one step bigger. */
export const PAGE_TITLE = "text-2xl md:text-4xl xl:text-5xl";
/** The title of a section. */
export const SECTION_TITLE = "text-xl md:text-3xl";
/** The title of a smaller part: a closed list, a band, a point of the privacy page. */
export const SMALL_TITLE = "text-lg leading-snug md:text-xl md:leading-tight";
/** Text to be read, not scanned: articles, descriptions. */
export const READING = "text-lg leading-[1.7]";
