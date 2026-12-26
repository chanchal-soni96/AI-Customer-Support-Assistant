
from app.services.chunking_service import ChunkingService


def test_empty_text_returns_empty_list():
    assert ChunkingService.split_text("") == []


def test_whitespace_text_returns_empty_list():
    assert ChunkingService.split_text("   \n  ") == []


def test_short_text_returns_one_chunk():
    text = "This is a short knowledge base document."

    chunks = ChunkingService.split_text(text)

    assert len(chunks) == 1
    assert chunks[0] == text


def test_long_text_is_split_into_multiple_chunks():
    text = "word " * 500

    chunks = ChunkingService.split_text(text)

    assert len(chunks) > 1
    assert all(
        len(chunk) <= ChunkingService.CHUNK_SIZE
        for chunk in chunks
    )


def test_chunks_preserve_overlap():
    text = "word " * 500

    chunks = ChunkingService.split_text(text)

    assert len(chunks) >= 2

    # The end of the first chunk should overlap
    # with the beginning of the second chunk.
    assert chunks[0][-100:] in chunks[1]


def test_chunks_do_not_contain_empty_values():
    text = "word " * 500

    chunks = ChunkingService.split_text(text)

    assert all(chunk.strip() for chunk in chunks)
