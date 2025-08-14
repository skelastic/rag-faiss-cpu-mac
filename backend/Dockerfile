FROM python:3.11-slim

WORKDIR /app

# Install build deps
# Install build tools & dependencies for GPT4All
# Clone GPT4All v2.8.2 and build
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    cmake \
    git \
    curl \
    python3-dev \
    libssl-dev \
    libcurl4-openssl-dev \
    pkg-config \
    && rm -rf /var/lib/apt/lists/*

# Build core library from latest main
#RUN git clone --recurse-submodules https://github.com/nomic-ai/gpt4all.git /tmp/gpt4all \
#    && cd /tmp/gpt4all \
#    && mkdir build && cd build \
#    && cmake .. -DCMAKE_BUILD_TYPE=RelWithDebInfo \
#    && cmake --build . --parallel

# Install Python binding pinned to 2.8.2
#RUN pip install --no-cache-dir gpt4all==2.8.2

# Clone and build GPT4All (C++ lib + Python bindings)
#RUN git clone --recurse-submodules https://github.com/nomic-ai/gpt4all.git /tmp/gpt4all
#WORKDIR /tmp/gpt4all/llmodel
#WORKDIR /tmp/gpt4all/gpt4all-backend
#RUN mkdir build && cd build && cmake ../ && make -j$(nproc)

#WORKDIR /tmp/gpt4all/gpt4all-bindings/python
#RUN pip install --no-cache-dir .

# Back to app
WORKDIR /app
COPY app/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Create models directory and download model at build time
RUN mkdir -p /models
COPY models/* /models/

#RUN apt-get update && apt-get install -y git
#RUN apt-get update && apt-get install -y git cmake liblzma-dev
#RUN apt-get update && apt-get install -y git cmake liblzma-dev g++
#RUN apt-get install -y liblzma-dev

#RUN cd /tmp && git clone --recurse-submodules https://github.com/nomic-ai/gpt4all &&  cd gpt4all/gpt4all-backend/ && mkdir build && cd build && cmake .. -DLLMODEL_CUDA=OFF -DLLMODEL_KOMPUTE=OFF &&  cmake --build . --parallel  && cd ../../gpt4all-bindings/python && pip3 install -e .

COPY app/ .

EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]