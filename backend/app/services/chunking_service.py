
class ChunkingService:

    CHUNK_SIZE = 1000
    CHUNK_OVERLAP = 200
    MIN_CHUNK_SIZE = 50

    @staticmethod
    def split_text(text: str) -> list[str]:
        """
        Split extracted document text into overlapping chunks.
        """

        if not text or not text.strip():
            return []

        # Normalize whitespace
        text = " ".join(text.split())

        # Keep short documents as a single chunk
        if len(text) <= ChunkingService.CHUNK_SIZE:
            return [text]
    
        chunks = []
        start = 0
        text_length = len(text)

        while start < text_length:
            end = min(start + ChunkingService.CHUNK_SIZE, text_length)

            # Avoid cutting a word in half where possible
            if end < text_length:
                boundary = text.rfind(" ", start, end)

                if boundary > start:
                    end = boundary

            chunk = text[start:end].strip()

            if len(chunk) >= ChunkingService.MIN_CHUNK_SIZE:
                chunks.append(chunk)

            if end >= text_length:
                break

            start = end - ChunkingService.CHUNK_OVERLAP

        return chunks
