from sqlalchemy import Column, Integer, String, Text
from database import Base


class TextEntry(Base):
    __tablename__ = "text_entries"

    id = Column(Integer, primary_key=True, index=True)
    content = Column(Text, nullable=False)
